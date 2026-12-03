import { openDatabaseAsync } from 'expo-sqlite';
import { migrate } from '../database/migrate';
import type { Entry } from '../types/finance';

export async function readEntries(): Promise<Entry[]> {
  const db = await openDatabaseAsync('keuangan.db');
  try {
    await migrate(db);
    return await db.getAllAsync<Entry>(`
    SELECT e.id, e.kind, e.title, e.amount, e.occurred_at AS occurredAt,
           c.id AS categoryId, c.name AS category, w.name AS wallet
    FROM entries e JOIN categories c ON c.id = e.category_id
    JOIN wallets w ON w.id = e.wallet_id
    ORDER BY e.occurred_at DESC, e.id
    `);
  } finally {
    await db.closeAsync();
  }
}
