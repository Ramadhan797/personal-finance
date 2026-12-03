import type { SQLiteDatabase } from 'expo-sqlite';
import { v1 } from './migrations/v1.ts';

export async function migrate(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.withExclusiveTransactionAsync(async (tx) => {
    const row = await tx.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    if (row?.user_version === 1) return;
    if (row?.user_version !== 0) throw new Error('Versi basis data belum didukung.');
    await tx.execAsync(v1);
    await tx.execAsync('PRAGMA user_version = 1');
  });
}
