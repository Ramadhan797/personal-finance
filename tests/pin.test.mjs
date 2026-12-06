import { Buffer } from 'node:buffer';
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, pbkdf2Sync } from 'node:crypto';
import { createPinService } from '../src/security/pin.ts';

const example = '028591';
function fixture() {
  const disk = { raw: null, enrolled: false };
  let time = 1700000000000;
  const ports = {
    read: async () => disk.raw,
    write: async (raw) => {
      disk.raw = raw;
    },
    remove: async () => {
      disk.raw = null;
    },
    marked: async () => disk.enrolled,
    mark: async (value) => {
      disk.enrolled = value;
    },
    salt: async () => randomBytes(16).toString('hex'),
    derive: async (pin, salt) =>
      pbkdf2Sync(pin, Buffer.from(salt, 'hex'), 600000, 32, 'sha256').toString('hex'),
    exclusive: (f) => f(),
  };
  const restart = () => createPinService(ports, () => time);
  return {
    disk,
    ports,
    restart,
    service: restart(),
    advance: (ms) => {
      time += ms;
    },
  };
}

test('PIN opsional, enam digit termasuk nol awal, konfirmasi dan salt baru setiap pendaftaran', async () => {
  const { service, disk } = fixture();
  assert.equal((await service.status()).enabled, false);
  for (const invalid of ['123', '12345A', '1234567', '１２３４５６']) {
    await assert.rejects(service.setup(invalid, invalid), /enam digit/);
  }
  await assert.rejects(service.setup(example, '000000'), /belum cocok/);
  assert.equal(disk.raw, null);
  await service.setup(example, example);
  const first = JSON.parse(disk.raw);
  assert.match(first.salt, /^[0-9a-f]{32}$/);
  assert.match(first.verifier, /^[0-9a-f]{64}$/);
  assert.deepEqual(Object.keys(first).sort(), ['failures', 'salt', 'until', 'verifier', 'version']);
  await assert.rejects(service.setup('222222', '222222'), /sudah aktif/);
  await service.verify(example);
  await service.remove(example);
  await service.setup(example, example);
  assert.notEqual(JSON.parse(disk.raw).salt, first.salt);
  assert.notEqual(JSON.parse(disk.raw).verifier, first.verifier);
});

test('jeda meningkat hingga 15 menit dan bertahan saat layanan dimulai ulang', async () => {
  const { service, restart, disk, advance } = fixture();
  await service.setup(example, example);
  for (const seconds of [1, 2, 4, 8, 60, 120, 240, 480, 900, 900]) {
    await assert.rejects(
      restart().verify('999999'),
      new RegExp('PIN salah.*' + seconds + ' detik'),
    );
    const reserved = disk.raw;
    await assert.rejects(restart().verify(example), /Coba lagi/);
    assert.equal(disk.raw, reserved);
    advance(seconds * 1000);
  }
  await restart().verify(example);
  assert.deepEqual(await restart().status(), { enabled: true, until: 0 });
  assert.equal(JSON.parse(disk.raw).failures, 0);
});

test('ubah dan nonaktifkan memerlukan PIN lama dan mengikuti batas percobaan yang sama', async () => {
  const { service, disk, advance } = fixture();
  await service.setup(example, example);
  const { salt, verifier } = JSON.parse(disk.raw);
  await assert.rejects(service.change('111111', '222222', '222222'), /PIN salah/);
  await assert.rejects(service.remove(example), /Coba lagi/);
  assert.equal(JSON.parse(disk.raw).verifier, verifier);
  advance(1000);
  await service.change(example, '222222', '222222');
  assert.notEqual(JSON.parse(disk.raw).salt, salt);
  await assert.rejects(service.remove(example), /PIN salah/);
  advance(1000);
  assert.equal((await service.status()).enabled, true);
  await service.remove('222222');
  assert.equal(disk.enrolled, false);
  assert.equal((await service.status()).enabled, false);
});

test('penanda aktif, penyimpanan tak tersedia, rekaman rusak dan versi asing tidak membuka buku', async () => {
  const { disk, ports, restart } = fixture();
  disk.enrolled = true;
  await assert.rejects(restart().status(), /tetap terkunci/);
  await assert.rejects(restart().setup(example, example), /tetap terkunci/);
  for (const raw of ['', '{}', '{"version":2}', '{"version":1,"salt":"rusak"}']) {
    disk.raw = raw;
    await assert.rejects(restart().status());
    await assert.rejects(restart().verify(example));
  }
  ports.read = async () => {
    throw new Error('Penyimpanan terkunci');
  };
  await assert.rejects(restart().status());
});

test('interupsi saat derivasi atau penulisan tidak memberi sesi atau percobaan gratis', async () => {
  const { ports, service, disk, restart, advance } = fixture();
  await service.setup(example, example);
  const derive = ports.derive;
  ports.derive = async () => {
    throw new Error('Terputus');
  };
  await assert.rejects(service.verify(example), /Terputus/);
  ports.derive = derive;
  await assert.rejects(restart().verify(example), /Coba lagi/);
  advance(1000);
  const write = ports.write;
  ports.write = async (v) => {
    if (JSON.parse(v).failures === 0) throw new Error('Gagal menyimpan');
    await write(v);
  };
  await assert.rejects(restart().verify(example), /Gagal menyimpan/);
  assert.equal(JSON.parse(disk.raw).failures, 2);
  await assert.rejects(restart().verify(example), /Coba lagi/);
});

test('penanda dapat dipulihkan bila aktivasi atau penghapusan terputus', async () => {
  const { ports, service, disk, restart } = fixture();
  ports.mark = async () => {
    throw new Error('Terputus');
  };
  await assert.rejects(service.setup(example, example));
  assert.ok(disk.raw);
  ports.mark = async (v) => {
    disk.enrolled = v;
  };
  assert.equal((await restart().status()).enabled, true);
  assert.equal(disk.enrolled, true);
  ports.remove = async () => {
    throw new Error('Terputus');
  };
  await assert.rejects(service.remove(example));
  assert.equal(disk.enrolled, false);
  assert.equal((await restart().status()).enabled, true);
  assert.equal(disk.enrolled, true);
});

test('Face ID memerlukan verifikasi PIN; blokir berlaku sebelum dan setelah pembuktian', async () => {
  const { service, disk, advance } = fixture();
  let prompts = 0;
  const prove = async (salt) => {
    prompts++;
    assert.equal(salt, JSON.parse(disk.raw).salt);
  };
  await assert.rejects(service.verifyFace(prove));
  await service.setup(example, example);
  await assert.rejects(service.enrollFace('999999', prove));
  await assert.rejects(service.verifyFace(prove), /Coba lagi/);
  assert.equal(prompts, 0);
  advance(1000);
  await service.enrollFace(example, prove);
  await service.verifyFace(prove);
  assert.equal(prompts, 2);
  await assert.rejects(
    service.verifyFace(async () => {
      throw new Error('Dibatalkan');
    }),
  );
  await assert.rejects(
    service.verifyFace(async () => {
      const c = JSON.parse(disk.raw);
      disk.raw = JSON.stringify({ ...c, failures: 5, until: Date.now() + 60000 });
    }),
    /berubah/,
  );
});

test('ekspor memerlukan verifikasi baru sekalipun sesi telah dibuka', async () => {
  const { service, advance } = fixture();
  let reads = 0;
  const snapshot = async () => ++reads;
  await service.withBackupAccess('', snapshot);
  await service.setup(example, example);
  await service.verify(example);
  await assert.rejects(service.withBackupAccess('999999', snapshot), /PIN salah/);
  await assert.rejects(service.withBackupAccess(example, snapshot), /Coba lagi/);
  assert.equal(reads, 1);
  advance(1000);
  await service.withBackupAccess(example, snapshot);
  assert.equal(reads, 2);
});
