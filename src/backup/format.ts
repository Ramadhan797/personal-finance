import { columns } from '../database/bookColumns.ts';
import type { Book } from '../types/finance.ts';

export const maxBytes = 16 * 1024 * 1024;
export class BackupSizeError extends Error {
  constructor() {
    super('Berkas cadangan melebihi batas pemulihan 16 MiB.');
  }
}
export const iterations = 600_000;
export function validatePhrase(phrase: string, confirmation: string) {
  const chars = Array.from(phrase);
  const words = phrase.trim().split(/\s+/u);
  const groups = [/\p{Ll}/u, /\p{Lu}/u, /\p{N}/u, /[^\p{L}\p{N}\s]/u];
  if (
    chars.length < 16 ||
    chars.length > 256 ||
    new Set(chars).size < 7 ||
    (new Set(words).size < 4 && groups.filter((group) => group.test(phrase)).length < 3)
  )
    throw new Error(
      'Gunakan 16–256 karakter: empat kata berbeda atau kombinasi huruf, angka, dan simbol.',
    );
  if (phrase !== confirmation) throw new Error('Konfirmasi frasa belum cocok.');
}

export function serializeBook(book: Book) {
  const snapshot: Record<string, unknown> = { revision: book.revision, onboarded: book.onboarded };
  for (const table of Object.keys(columns) as (keyof typeof columns)[]) {
    snapshot[table] = book[table].map((row) =>
      Object.fromEntries(
        columns[table].map((field) => {
          const value = row[field as keyof typeof row];
          if (value === undefined) throw new Error('Rekaman buku tidak lengkap.');
          return [field, value];
        }),
      ),
    );
  }
  return JSON.stringify(snapshot);
}
export interface Cipher {
  randomHex(size: number): Promise<string>;
  seal(phrase: string, salt: string, nonce: string, header: string, data: string): Promise<string>;
}
export async function createBackup(
  book: Book,
  phrase: string,
  confirmation: string,
  cipher: Cipher,
  signal: AbortSignal,
) {
  validatePhrase(phrase, confirmation);
  if (signal.aborted) throw new Error('Ekspor dibatalkan.');
  const salt = await cipher.randomHex(16);
  const nonce = await cipher.randomHex(12);
  const header = JSON.stringify({
    format: 'personal-finance',
    version: 1,
    schema: { sqlite: 5, indexedDB: 4 },
    createdAt: new Date().toISOString(),
    encryption: 'AES-256-GCM',
    kdf: 'PBKDF2-HMAC-SHA-256',
    iterations,
    salt,
    nonce,
  });
  if (signal.aborted) throw new Error('Ekspor dibatalkan.');
  const ciphertext = await cipher.seal(phrase, salt, nonce, header, serializeBook(book));
  if (signal.aborted) throw new Error('Ekspor dibatalkan.');
  // Header v1 dan ciphertext Base64 hanya memuat ASCII.
  const envelope = JSON.stringify({ header, ciphertext });
  if (envelope.length > maxBytes) throw new BackupSizeError();
  return envelope;
}
