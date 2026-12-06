import { iterations, type Cipher } from './format.ts';
const encoder = () => new TextEncoder();
const bytes = (hex: string) => Uint8Array.from(hex.match(/../g)!, (v) => parseInt(v, 16));
export const cipher: Cipher = {
  randomHex: async (size) =>
    Array.from(crypto.getRandomValues(new Uint8Array(size)), (b) =>
      b.toString(16).padStart(2, '0'),
    ).join(''),
  async seal(phrase, salt, nonce, header, data) {
    const enc = encoder();
    const material = await crypto.subtle.importKey('raw', enc.encode(phrase), 'PBKDF2', false, [
      'deriveKey',
    ]);
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', iterations, salt: bytes(salt) },
      material,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt'],
    );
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
  if (signal.aborted || document.hidden) return false;
  const url = URL.createObjectURL(new Blob([envelope], { type: 'application/octet-stream' }));
  const a = document.createElement('a');
  try {
    a.href = url;
    a.download = 'keuangan-' + Date.now() + '.kpc';
    document.body.appendChild(a);
    a.click();
    return true;
  } finally {
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
