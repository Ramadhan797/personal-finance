import { replacement } from '../backup/restore.ts';
import { columns } from '../database/bookColumns.ts';
import { atomic, type Connection } from '../database/connection.ts';
import { applyCommand } from '../domain/commands.ts';
import type { Book, Category, Command, Transaction, Wallet } from '../types/finance.ts';

const tableOrder = [
  'wallets',
  'categories',
  'entries',
  'budgets',
  'budget_rules',
  'budget_alerts',
  'goals',
  'allocations',
  'obligations',
  'payments',
  'schedules',
  'schedule_rules',
  'occurrences',
] as const;
async function read(db: Connection): Promise<Book> {
  const settings = await db.getFirstAsync<{ onboarded: number; revision: number }>(
    'SELECT * FROM settings WHERE id=1',
  );
  if (!settings) throw new Error('Pengaturan buku tidak tersedia.');
  return {
    schedules: await db.getAllAsync('SELECT * FROM schedules'),
    schedule_rules: await db.getAllAsync('SELECT * FROM schedule_rules'),
    occurrences: await db.getAllAsync('SELECT * FROM occurrences'),
    goals: await db.getAllAsync('SELECT * FROM goals'),
    allocations: await db.getAllAsync('SELECT * FROM allocations'),
    obligations: await db.getAllAsync('SELECT * FROM obligations'),
    payments: await db.getAllAsync('SELECT * FROM payments'),
    budgets: await db.getAllAsync('SELECT * FROM budgets'),
    budget_rules: await db.getAllAsync('SELECT * FROM budget_rules'),
    budget_alerts: await db.getAllAsync('SELECT * FROM budget_alerts'),
    wallets: await db.getAllAsync<Wallet>('SELECT * FROM wallets'),
    categories: await db.getAllAsync<Category>('SELECT * FROM categories'),
    entries: await db.getAllAsync<Transaction>('SELECT * FROM entries'),
    onboarded: !!settings.onboarded,
    revision: settings.revision,
  };
}
export function readBook(db: Connection) {
  return atomic(db, () => read(db), false);
}
export function commitBook(
  db: Connection,
  command: Command,
  revision: number,
  signal?: AbortSignal,
) {
  return atomic(db, async () => {
    if (signal?.aborted) throw new Error('Sesi telah berakhir.');
    const old = await read(db),
      next = applyCommand(old, command, revision);
    for (const table of tableOrder) {
      if (old[table] === next[table]) continue;
      const unchanged = new Set<Book[typeof table][number]>(old[table]);
      const fields = columns[table];
      // Nama tabel dan kolom hanya berasal dari daftar statis di atas.
      const sql =
        'INSERT INTO ' +
        table +
        ' (' +
        fields.join(',') +
        ') VALUES (' +
        fields.map(() => '?').join(',') +
        ') ON CONFLICT(id) DO UPDATE SET ' +
        fields
          .slice(1)
          .map((f) => f + '=excluded.' + f)
          .join(',');
      for (const row of next[table])
        if (!unchanged.has(row)) {
          const values = fields.map((f) => row[f as keyof typeof row]);
          await db.runAsync(sql, ...values);
        }
    }
    await db.runAsync(
      'UPDATE settings SET onboarded=?,revision=? WHERE id=1',
      Number(next.onboarded),
      next.revision,
    );
    if (signal?.aborted) throw new Error('Sesi telah berakhir.');
    return next;
  });
}

export async function replaceSqlBook(
  db: Connection,
  incoming: Book,
  revision: number,
  safety: Book | null,
  guard: () => Promise<void>,
) {
  return atomic(db, async () => {
    await guard();
    const next = replacement(await read(db), incoming, revision, safety);
    await db.execAsync('PRAGMA defer_foreign_keys=ON');
    for (const table of [...tableOrder].reverse()) await db.execAsync('DELETE FROM ' + table);
    for (const table of tableOrder) {
      const fields = columns[table];
      const sql =
        'INSERT INTO ' +
        table +
        ' (' +
        fields.join(',') +
        ') VALUES (' +
        fields.map(() => '?').join(',') +
        ')';
      for (const row of next[table])
        await db.runAsync(sql, ...fields.map((f) => row[f as keyof typeof row]));
      await guard();
    }
    await db.runAsync(
      'UPDATE settings SET revision=?,onboarded=? WHERE id=1',
      next.revision,
      Number(next.onboarded),
    );
    await guard();
    return next;
  });
}
