// Adapter khusus pratinjau web. Metro memilih pinPlatform.native pada iPhone.
import { createPinService, hex } from './pin';

const key = 'pratinjau.pin.v1';
const marker = 'pratinjau.pin.aktif';
export const pinNotice = 'Simulasi PIN untuk pengujian browser. Gunakan PIN dan data contoh.';
export const pinService = createPinService({
  read: async () => localStorage.getItem(key),
  write: async (value) => localStorage.setItem(key, value),
  remove: async () => localStorage.removeItem(key),
  marked: async () => localStorage.getItem(marker) !== null,
  mark: async (enabled) => {
    if (enabled) localStorage.setItem(marker, '1');
    else localStorage.removeItem(marker);
  },
  salt: async () => hex(crypto.getRandomValues(new Uint8Array(16))),
  derive: async (pin, salt) => {
    const bytes = Uint8Array.from(salt.match(/../g)!, (s) => parseInt(s, 16));
    const material = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(pin),
      'PBKDF2',
      false,
      ['deriveBits'],
    );
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: bytes },
      material,
      256,
    );
    return hex(new Uint8Array(bits));
  },
  exclusive: async (work) => navigator.locks.request(key, work),
});
export function watchPin(listener: () => void) {
  const changed = (e: StorageEvent) => {
    if (e.key === key && e.oldValue && e.newValue) {
      try {
        const before = JSON.parse(e.oldValue);
        const after = JSON.parse(e.newValue);
        if (
          before.version === after.version &&
          before.salt === after.salt &&
          before.verifier === after.verifier
        )
          return;
      } catch {
        /* Pembacaan ulang akan mengunci buku jika rekaman rusak. */
      }
    }
    if (e.key === null || e.key === marker || e.key === key) listener();
  };
  window.addEventListener('storage', changed);
  return () => window.removeEventListener('storage', changed);
}
