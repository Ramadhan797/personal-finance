import { iterations, serializeBook } from './format.ts';
import { exact, valid, validateBook } from './validate.ts';
import { freshBook } from '../domain/catalog.ts';
import type { Book } from '../types/finance.ts';
export const maxBytes = 16 * 1024 * 1024;
type Open = (
  phrase: string,
  salt: string,
  nonce: string,
  header: string,
  data: string,
) => Promise<string>;
export async function inspectBackup(raw: string, phrase: string, open: Open) {
  if (raw.length > maxBytes || !phrase || Array.from(phrase).length > 256)
    throw new Error('Ukuran berkas atau panjang frasa tidak didukung.');
  const env: unknown = JSON.parse(raw);
  exact(env, ['header', 'ciphertext']);
  valid(
    typeof env.header === 'string' &&
      env.header.length < 2048 &&
      typeof env.ciphertext === 'string',
  );
  const h: unknown = JSON.parse(env.header);
  exact(h, [
    'format',
    'version',
    'schema',
    'createdAt',
    'encryption',
    'kdf',
    'iterations',
    'salt',
    'nonce',
  ]);
  exact(h.schema, ['sqlite', 'indexedDB']);
  if (
    h.format !== 'personal-finance' ||
    h.version !== 1 ||
    h.schema.sqlite !== 5 ||
    h.schema.indexedDB !== 4 ||
    h.encryption !== 'AES-256-GCM' ||
    h.kdf !== 'PBKDF2-HMAC-SHA-256' ||
    h.iterations !== iterations
  )
    throw new Error('Versi, skema atau parameter enkripsi tidak didukung.');
  valid(
    typeof h.createdAt === 'string' &&
      Number.isFinite(Date.parse(h.createdAt)) &&
      new Date(h.createdAt).toISOString() === h.createdAt,
  );
  valid(
    typeof h.salt === 'string' &&
      /^[a-f0-9]{32}$/.test(h.salt) &&
      typeof h.nonce === 'string' &&
      /^[a-f0-9]{24}$/.test(h.nonce),
  );
  valid(
    env.ciphertext.length >= 24 &&
      env.ciphertext.length % 4 === 0 &&
      /^[A-Za-z0-9+/]+={0,2}$/.test(env.ciphertext),
  );
  let data: string;
  try {
    data = await open(phrase, h.salt, h.nonce, env.header, env.ciphertext);
  } catch {
    throw new Error('Frasa salah atau berkas rusak.');
  }
  return { book: validateBook(JSON.parse(data)), date: h.createdAt };
}
export function requiresSafety(b: Book) {
  if (
    b.onboarded ||
    b.revision ||
    b.wallets.length ||
    b.entries.length ||
    b.budgets.length ||
    b.goals.length ||
    b.obligations.length ||
    b.schedules.length
  )
    return true;
  const defaults = freshBook().categories;
  return (
    b.categories.length !== defaults.length ||
    b.categories.some(
      (c) =>
        !defaults.some(
          (d) =>
            d.id === c.id &&
            d.name === c.name &&
            d.kind === c.kind &&
            d.parent_id === c.parent_id &&
            d.icon === c.icon &&
            d.color === c.color &&
            d.position === c.position &&
            d.archived === c.archived,
        ),
    )
  );
}
export function replacement(current: Book, incoming: Book, expected: number, safety: Book | null) {
  if (expected !== current.revision || !Number.isSafeInteger(expected + 1))
    throw new Error('Buku tujuan berubah. Mulai kembali pemulihan.');
  if (requiresSafety(current) && (!safety || serializeBook(safety) !== serializeBook(current)))
    throw new Error('Cadangan pengaman harus sama dengan revisi buku tujuan.');
  return { ...validateBook(incoming), revision: expected + 1 };
}
