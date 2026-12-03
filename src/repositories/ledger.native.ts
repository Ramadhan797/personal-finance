import { openDatabaseAsync } from 'expo-sqlite';
import { migrate } from '../database/migrate';
import { readBook, commitBook } from './sqlBook';
import type { Command } from '../types/finance';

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
export const commit = (command: Command, revision: number) =>
  serial((db) => commitBook(db, command, revision));
