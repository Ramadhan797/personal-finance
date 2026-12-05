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
async function access(command?: Command, revision = 0): Promise<Book> {
  const db = await open();
  try {
    return await new Promise<Book>((resolve, reject) => {
      const tx = db.transaction('buku', 'readwrite'),
        store = tx.objectStore('buku');
      const req = store.get('lokal');
      let result: Book, reason: unknown;
      req.onsuccess = () => {
        try {
          const current: Book = req.result ?? freshBook();
          result = command ? applyCommand(current, command, revision) : current;
          if (command || !req.result) store.put(result, 'lokal');
        } catch (error) {
          reason = error;
          tx.abort();
        }
      };
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(reason ?? tx.error ?? new Error('Penyimpanan browser terhenti.'));
    });
  } finally {
    db.close();
  }
}
export const loadBook = () => access();
export const commit = (command: Command, revision: number) => access(command, revision);
