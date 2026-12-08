// Versi 1 menetapkan PBKDF2-HMAC-SHA-256, 600.000 iterasi dan keluaran 32 byte.
export interface PinPorts {
  read(): Promise<string | null>;
  write(data: string): Promise<void>;
  remove(): Promise<void>;
  marked(): Promise<boolean>;
  mark(enabled: boolean): Promise<void>;
  salt(): Promise<string>;
  derive(pin: string, salt: string): Promise<string>;
  exclusive<T>(work: () => Promise<T>): Promise<T>;
}

interface Credential {
  version: 1;
  salt: string;
  verifier: string;
  failures: number;
  until: number;
}

export const forgotten =
  'Jika PIN terlupa, akses ke buku dengan PIN tersebut tidak dapat dipulihkan. Simpan PIN di pengelola kata sandi pribadi.';

export class PinError extends Error {}
const sixDigits = /^[0-9]{6}$/;
const saltFormat = /^[0-9a-f]{32}$/;
const keyFormat = /^[0-9a-f]{64}$/;
export const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

export function pinMessage(error: unknown) {
  return error instanceof PinError
    ? error.message
    : 'Penyimpanan atau pemeriksaan PIN gagal. Coba lagi.';
}

function newPin(pin: string, confirmation: string) {
  if (!sixDigits.test(pin)) throw new PinError('Masukkan tepat enam digit.');
  if (pin !== confirmation) throw new PinError('Konfirmasi PIN belum cocok.');
}

function waitMessage(until: number, now: number) {
  return 'Coba lagi dalam ' + Math.ceil((until - now) / 1000) + ' detik.';
}

export function createPinService(p: PinPorts, now = Date.now) {
  async function read(): Promise<Credential | null> {
    const raw = await p.read();
    if (raw === null) {
      if (await p.marked())
        throw new PinError('Pemeriksa PIN tidak tersedia. Buku tetap terkunci.');
      return null;
    }
    const c = JSON.parse(raw);
    if (
      c?.version !== 1 ||
      typeof c.salt !== 'string' ||
      !saltFormat.test(c.salt) ||
      typeof c.verifier !== 'string' ||
      !keyFormat.test(c.verifier) ||
      !Number.isSafeInteger(c.failures) ||
      c.failures < 0 ||
      c.failures > 9 ||
      !Number.isSafeInteger(c.until) ||
      c.until < 0 ||
      (c.failures === 0) !== (c.until === 0)
    )
      throw new PinError('Status PIN tidak dapat dibaca. Buku tetap terkunci.');
    return c;
  }
  async function storeNew(pin: string) {
    const salt = await p.salt();
    if (!saltFormat.test(salt)) throw new Error('Salt tidak valid.');
    const verifier = await p.derive(pin, salt);
    if (!keyFormat.test(verifier)) throw new Error('Derivasi PIN gagal.');
    await p.write(JSON.stringify({ version: 1, salt, verifier, failures: 0, until: 0 }));
    await p.mark(true);
  }
  async function check(pin: string) {
    if (!sixDigits.test(pin)) throw new PinError('Masukkan tepat enam digit.');
    const c = await read();
    if (!c) throw new PinError('PIN belum diaktifkan.');
    const time = now();
    if (time < c.until) throw new PinError(waitMessage(c.until, time));
    const failures = Math.min(c.failures + 1, 9);
    const seconds = failures < 5 ? 2 ** (failures - 1) : Math.min(900, 60 * 2 ** (failures - 5));
    const until = time + seconds * 1000;
    // Pesan jatah percobaan secara persisten sebelum menjalankan KDF.
    await p.write(JSON.stringify({ ...c, failures, until }));
    const actual = await p.derive(pin, c.salt);
    if (!keyFormat.test(actual)) throw new Error('Derivasi PIN gagal.');
    let diff = 0;
    for (let i = 0; i < 64; i++) diff |= actual.charCodeAt(i) ^ c.verifier.charCodeAt(i);
    if (diff) throw new PinError('PIN salah. ' + waitMessage(until, time));
    return c;
  }
  return {
    status: () =>
      p.exclusive(async () => {
        const c = await read();
        if (c && !(await p.marked())) await p.mark(true);
        return { enabled: !!c, until: c?.until ?? 0 };
      }),
    setup: (pin: string, confirmation: string) =>
      p.exclusive(async () => {
        newPin(pin, confirmation);
        if (await read()) throw new PinError('PIN sudah aktif.');
        await storeNew(pin);
      }),
    verify: (pin: string) =>
      p.exclusive(async () => {
        const c = await check(pin);
        await p.write(JSON.stringify({ ...c, failures: 0, until: 0 }));
      }),
    withBackupAccess: <T>(pin: string, work: () => Promise<T>) =>
      p.exclusive(async () => {
        if (await read()) {
          const c = await check(pin);
          await p.write(JSON.stringify({ ...c, failures: 0, until: 0 }));
        }
        return work();
      }),
    enrollFace: (pin: string, enroll: (salt: string) => Promise<void>) =>
      p.exclusive(async () => {
        const c = await check(pin);
        await p.write(JSON.stringify({ ...c, failures: 0, until: 0 }));
        await enroll(c.salt);
      }),
    verifyFace: (prove: (salt: string) => Promise<void>) =>
      p.exclusive(async () => {
        const c = await read();
        if (!c) throw new PinError('Aktifkan PIN terlebih dahulu.');
        if (c.until > now()) throw new PinError(waitMessage(c.until, now()));
        await prove(c.salt);
        const latest = await read();
        if (!latest || latest.salt !== c.salt || latest.until > now())
          throw new PinError('Status keamanan berubah. Gunakan PIN.');
      }),
    change: (current: string, pin: string, confirmation: string) =>
      p.exclusive(async () => {
        newPin(pin, confirmation);
        await check(current);
        await storeNew(pin);
      }),
    remove: (pin: string) =>
      p.exclusive(async () => {
        await check(pin);
        // Selama penghapusan belum selesai, pemeriksa yang masih ada tetap mengunci buku.
        await p.mark(false);
        await p.remove();
      }),
  };
}
