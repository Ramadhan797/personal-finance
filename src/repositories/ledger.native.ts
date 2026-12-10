import { RestoreBusy } from './restoreLock';
import { openDatabaseAsync } from 'expo-sqlite';
import { migrate } from '../database/migrate';
import { readBook, commitBook, replaceSqlBook } from './sqlBook';
import type { Book, Command } from '../types/finance';

async function open() {
  const db = await openDatabaseAsync('keuangan.db', { useNewConnection: true });
  try {
    await migrate(db);
    return db;
  } catch (error) {
    await db.closeAsync();
    throw error;
  }
}
let connection: ReturnType<typeof open> | undefined;
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(work: (db: Awaited<ReturnType<typeof open>>) => Promise<T>) {
  const result = queue.then(async () => {
    connection ??= open().catch((error) => {
      connection = undefined;
      throw error;
    });
    return work(await connection);
  });
  queue = result.catch(() => undefined);
  return result;
}
export const loadBook = () => serial(readBook);
let reserved = false;
export async function reserveRestore() {
  if (reserved) throw new RestoreBusy();
  reserved = true;
  return () => {
    reserved = false;
  };
}
export const commit = async (command: Command, revision: number, signal?: AbortSignal) => {
  if (reserved) throw new RestoreBusy();
  return serial((db) => commitBook(db, command, revision, signal));
};

export const restoreBook = (
  book: Book,
  rev: number,
  safety: Book | null,
  signal: AbortSignal,
  guard: () => Promise<void>,
) =>
  serial((db) =>
    replaceSqlBook(db, book, rev, safety, async () => {
      await guard();
      if (signal.aborted) throw new Error('Pemulihan dibatalkan.');
    }),
  );
