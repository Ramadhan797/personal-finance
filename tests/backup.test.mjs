import test from 'node:test';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createDecipheriv, pbkdf2Sync } from 'node:crypto';
import { database } from './sqlite-adapter.mjs';
import { migrate } from '../src/database/migrate.ts';
import { readBook } from '../src/repositories/sqlBook.ts';
import { createBackup, maxBytes, validatePhrase, serializeBook } from '../src/backup/format.ts';
import { cipher } from '../src/backup/platform.ts';
import { freshBook } from '../src/domain/catalog.ts';

const phrase = 'Contoh uji empat kata 🔐';
const active = () => new AbortController().signal;
function decrypt(envelope, password) {
  const { header, ciphertext } = JSON.parse(envelope);
  const { salt, nonce, iterations } = JSON.parse(header);
  const key = pbkdf2Sync(password, Buffer.from(salt, 'hex'), iterations, 32, 'sha256');
  const sealed = Buffer.from(ciphertext, 'base64');
  const dec = createDecipheriv('aes-256-gcm', key, Buffer.from(nonce, 'hex'));
  dec.setAAD(Buffer.from(header));
  dec.setAuthTag(sealed.subarray(-16));
  return JSON.parse(Buffer.concat([dec.update(sealed.subarray(0, -16)), dec.final()]).toString());
}
test('seluruh baris SQLite v5 dan relasi historis tetap utuh; data keamanan dikecualikan', async () => {
  const db = database();
  try {
    await migrate(db.adapter);
    db.sqlite.exec(`
INSERT INTO wallets(id,name,opening) VALUES('w','Contoh',3000000);
INSERT INTO categories(id,kind,name) VALUES('c','expense','Kategori uji');
INSERT INTO entries(id,wallet_id,category_id,kind,title,amount,occurred_at,archived) VALUES('e','w','c','expense','Contoh',100,1,1);
INSERT INTO budgets VALUES('b','Uji',1,1);
INSERT INTO budget_rules VALUES('r','b',0,NULL,'day',1,100,'c','w',0,15);
INSERT INTO budget_alerts VALUES('a','b',0,100);
INSERT INTO goals VALUES('g','Uji',100,NULL,'','◆','#E3B53C','normal','w',1,1,0);
INSERT INTO allocations VALUES('x','g','w',100,1);
INSERT INTO obligations VALUES('o','debt','Uji','Uji',1000,'2023-01-01',NULL,'',0,NULL,1,1,0);
INSERT INTO payments VALUES('p','o','w','2023-02-01',100,0,0,NULL,1,1,0);
INSERT INTO schedules VALUES('s','archived',1,1);
INSERT INTO schedule_rules VALUES('sr','s',1,'2023-02-01',NULL,1,'Uji','installment',0,100,0,0,'w',NULL,'o','2023-02-01',NULL,'month',1,0,1,'');
INSERT INTO occurrences VALUES('occ','s','sr','2023-02-01','recorded','manual',NULL,'p','',1);
UPDATE settings SET revision=14,onboarded=1;`);
    const book = await readBook(db.adapter);
    const extra = {
      ...book,
      pinVerifier: 'secret',
      session: true,
      entries: book.entries.map((row) => ({ ...row, biometric: 'extra' })),
    };
    const envelope = await createBackup(extra, phrase, phrase, cipher, active());
    assert.deepEqual(decrypt(envelope, phrase), JSON.parse(JSON.stringify(book)));
    const tables = db.sqlite
      .prepare(
        "SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name!='settings'",
      )
      .all();
    for (const { name } of tables) {
      assert.ok(book[name].length > 0);
      assert.deepEqual(
        Object.keys(JSON.parse(serializeBook(extra))[name][0]).sort(),
        db.sqlite
          .prepare('PRAGMA table_info(' + name + ')')
          .all()
          .map((c) => c.name)
          .sort(),
      );
    }
  } finally {
    db.sqlite.close();
  }
});
test('salt dan nonce berbeda; kunci salah, metadata, tag dan ciphertext yang diubah ditolak', async () => {
  const make = () => createBackup(freshBook(), phrase, phrase, cipher, active());
  const first = JSON.parse(await make()),
    second = JSON.parse(await make());
  for (const field of ['salt', 'nonce'])
    assert.notEqual(JSON.parse(first.header)[field], JSON.parse(second.header)[field]);
  assert.throws(() => decrypt(JSON.stringify(first), 'kata lain'));
  assert.throws(() =>
    decrypt(
      JSON.stringify({ ...first, header: first.header.replace('"version":1', '"version":2') }),
      phrase,
    ),
  );
  for (const offset of [0, -1]) {
    const bytes = Buffer.from(first.ciphertext, 'base64');
    bytes[(bytes.length + offset) % bytes.length] ^= 1;
    assert.throws(() =>
      decrypt(JSON.stringify({ ...first, ciphertext: bytes.toString('base64') }), phrase),
    );
  }
});
test('PIN, frasa pendek dan konfirmasi berbeda ditolak', () => {
  for (const weak of ['123456', 'abcdefghijklmnopqrst', 'a'.repeat(60)])
    assert.throws(() => validatePhrase(weak, weak));
  assert.throws(() => validatePhrase(phrase, phrase + ' '));
});
test('pembatalan sebelum dan selama enkripsi tidak menyerahkan berkas', async () => {
  const job = new AbortController();
  const interrupted = {
    ...cipher,
    seal: async () => {
      job.abort();
      return 'discard';
    },
  };
  await assert.rejects(
    createBackup(freshBook(), phrase, phrase, interrupted, job.signal),
    /dibatalkan/,
  );
  await assert.rejects(createBackup(freshBook(), phrase, phrase, cipher, job.signal), /dibatalkan/);
});

test('pembacaan SQLite memakai satu revisi walaupun penulis lain melakukan commit', async () => {
  const { mkdtempSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const dir = mkdtempSync(join(tmpdir(), 'backup-uji-'));
  const path = join(dir, 'uji.sqlite');
  const reader = database(path),
    writer = database(path);
  try {
    reader.sqlite.exec('PRAGMA journal_mode=WAL');
    await migrate(reader.adapter);
    reader.sqlite.exec(
      "INSERT INTO wallets(id,name,opening) VALUES('w','Contoh',100);UPDATE settings SET revision=1;",
    );
    const adapter = {
      ...reader.adapter,
      getFirstAsync: async (sql) => {
        const settings = await reader.adapter.getFirstAsync(sql);
        writer.sqlite.exec(
          "BEGIN; UPDATE wallets SET opening=200 WHERE id='w'; UPDATE settings SET revision=2; COMMIT;",
        );
        return settings;
      },
    };
    const snapshot = await readBook(adapter);
    assert.equal(snapshot.revision, 1);
    assert.equal(snapshot.wallets[0].opening, 100);
    const later = await readBook(reader.adapter);
    assert.equal(later.revision, 2);
    assert.equal(later.wallets[0].opening, 200);
  } finally {
    reader.sqlite.close();
    writer.sqlite.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('ekspor melindungi batas ukuran berkas yang bisa dipulihkan', async () => {
  const sized = (size) => ({ ...cipher, seal: async () => 'A'.repeat(size) });
  const overhead = (await createBackup(freshBook(), phrase, phrase, sized(0), active())).length;
  assert.equal((await createBackup(freshBook(), phrase, phrase, sized(maxBytes-overhead), active())).length, maxBytes);
  await assert.rejects(createBackup(freshBook(), phrase, phrase, sized(maxBytes-overhead+1), active()), /16 MiB/);
});
