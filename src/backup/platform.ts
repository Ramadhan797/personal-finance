import { iterations, type Cipher } from './format.ts';
const encoder = () => new TextEncoder();
const bytes = (hex: string) => Uint8Array.from(hex.match(/../g)!, (v) => parseInt(v, 16));
async function derive(phrase: string, salt: string, use: 'encrypt' | 'decrypt') {
  const enc = encoder();
  const material = await crypto.subtle.importKey('raw', enc.encode(phrase), 'PBKDF2', false, [
    'deriveKey',
  ]);
  return await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', iterations, salt: bytes(salt) },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    [use],
  );
}
export const cipher: Cipher = {
  randomHex: async (size) =>
    Array.from(crypto.getRandomValues(new Uint8Array(size)), (b) =>
      b.toString(16).padStart(2, '0'),
    ).join(''),
  async seal(phrase, salt, nonce, header, data) {
    const enc = encoder();
    const key = await derive(phrase, salt, 'encrypt');
    const sealed = new Uint8Array(
      await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: bytes(nonce), additionalData: enc.encode(header), tagLength: 128 },
        key,
        enc.encode(data),
      ),
    );
    const chunks: string[] = [];
    for (let i = 0; i < sealed.length; i += 32768)
      chunks.push(String.fromCharCode(...sealed.subarray(i, i + 32768)));
    return btoa(chunks.join(''));
  },
};
export async function deliver(envelope: string, _epoch: number, signal: AbortSignal) {
  return download(envelope, 'kpc', signal);
}
export function download(data: BlobPart, extension: 'csv' | 'kpc' | 'pdf', signal: AbortSignal) {
  if (signal.aborted || document.hidden) return false;
  const url = URL.createObjectURL(
    new Blob([data], {
      type:
        extension === 'csv'
          ? 'text/csv;charset=utf-8'
          : extension === 'pdf'
            ? 'application/pdf'
            : 'application/octet-stream',
    }),
  );
  const a = document.createElement('a');
  try {
    a.href = url;
    a.download = 'keuangan-' + Date.now() + '.' + extension;
    document.body.appendChild(a);
    a.click();
    return true;
  } finally {
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export async function unseal(
  phrase: string,
  salt: string,
  nonce: string,
  header: string,
  data: string,
) {
  const key = await derive(phrase, salt, 'decrypt');
  const result = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: bytes(nonce), additionalData: encoder().encode(header), tagLength: 128 },
    key,
    Uint8Array.from(atob(data), (c) => c.charCodeAt(0)),
  );
  return new TextDecoder('utf-8', { fatal: true }).decode(result);
}
export async function pickBackup(limit: number): Promise<string | null> {
  const file = await new Promise<File | null>((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.kpc';
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.oncancel = () => resolve(null);
    input.click();
  });
  if (!file) return null;
  if (!file.name.toLowerCase().endsWith('.kpc') || file.size > limit)
    throw new Error('Pilih berkas .kpc hingga 16 MiB.');
  return file.text();
}

export const deliverCsv = async (data: string, _epoch: number, signal: AbortSignal) =>
  download(data, 'csv', signal);

export const deliverPdf = async (data: string, _epoch: number, signal: AbortSignal) =>
  !signal.aborted &&
  download(
    Uint8Array.from(atob(data), (c) => c.charCodeAt(0)),
    'pdf',
    signal,
  );
