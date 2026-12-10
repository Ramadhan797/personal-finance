import { RestoreBusy } from './restoreLock';
import { replacement } from '../backup/restore';
import type { Book, Command } from '../types/finance';
import { freshBook } from '../domain/catalog';
import { applyCommand } from '../domain/commands';

// Pada iPhone, Metro memilih ledger.native.ts. IndexedDB hanya berjalan di browser.
function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('keuangan-pribadi', 4);
    req.onupgradeneeded = (event) => {
      if (!event.oldVersion) {
        req.result.createObjectStore('buku');
        return;
      }
      const store = req.transaction!.objectStore('buku');
      const read = store.get('lokal');
      read.onsuccess = () => {
        if (read.result)
          store.put(
            {
              schedules: [],
              schedule_rules: [],
              occurrences: [],
              goals: [],
              allocations: [],
              obligations: [],
              payments: [],
              budgets: [],
              budget_rules: [],
              budget_alerts: [],
              ...read.result,
            },
            'lokal',
          );
      };
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function access(
  command?: Command,
  revision = 0,
  restore?: { book: Book; safety: Book | null; signal: AbortSignal },
  signal = restore?.signal,
): Promise<Book> {
  const db = await open();
  try {
    return await new Promise<Book>((resolve, reject) => {
      const tx = db.transaction('buku', 'readwrite'),
        store = tx.objectStore('buku');
      const abort = () => {
        try {
          tx.abort();
        } catch {
          /* Transaksi sudah selesai. */
        }
      };
      signal?.addEventListener('abort', abort);
      const req = store.get('lokal');
      let result: Book, reason: unknown;
      req.onsuccess = () => {
        try {
          const current: Book = req.result ?? freshBook();
          if (signal?.aborted)
            throw new Error(restore ? 'Pemulihan dibatalkan.' : 'Sesi telah berakhir.');
          result = restore
            ? replacement(current, restore.book, revision, restore.safety)
            : command
              ? applyCommand(current, command, revision)
              : current;
          if (command || restore || !req.result) store.put(result, 'lokal');
        } catch (error) {
          reason = error;
          tx.abort();
        }
      };
      tx.oncomplete = () => {
        signal?.removeEventListener('abort', abort);
        resolve(result);
      };
      tx.onabort = () => {
        signal?.removeEventListener('abort', abort);
        reject(reason ?? tx.error ?? new Error('Penyimpanan browser terhenti.'));
      };
    });
  } finally {
    db.close();
  }
}
export const loadBook = () => access();
function writeLock<T>(mode: LockMode, work: () => Promise<T>) {
  return navigator.locks.request('keuangan-pemulihan', { mode, ifAvailable: true }, (lock) => {
    if (!lock) throw new RestoreBusy();
    return work();
  });
}
export const commit = (command: Command, revision: number, signal?: AbortSignal) =>
  writeLock('shared', () => access(command, revision, undefined, signal));
export function reserveRestore(): Promise<() => void> {
  return new Promise((resolve, reject) => {
    void writeLock('exclusive', () => new Promise<void>((release) => resolve(release))).catch(
      reject,
    );
  });
}
// Pemanggil memegang reservasi sepanjang tinjauan. Revisi diperiksa lagi di dalam transaksi.
export const restoreBook = async (
  book: Book,
  rev: number,
  safety: Book | null,
  signal: AbortSignal,
  guard: () => Promise<void>,
) => {
  await guard();
  return access(undefined, rev, { book, safety, signal });
};
