import { atomic, type Connection } from '../database/connection.ts';
import { applyCommand } from '../domain/commands.ts';
import type { Book, Category, Command, Transaction, Wallet } from '../types/finance.ts';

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
const columns = {
  schedules: ['id', 'status', 'created_at', 'updated_at'],
  schedule_rules: [
    'id',
    'schedule_id',
    'issued',
    'effective',
    'until',
    'cursor',
    'title',
    'kind',
    'subscription',
    'amount',
    'interest',
    'fee',
    'wallet_id',
    'category_id',
    'obligation_id',
    'anchor',
    'ends',
    'frequency',
    'step',
    'automatic',
    'lead',
    'notes',
  ],
  occurrences: [
    'id',
    'schedule_id',
    'rule_id',
    'due',
    'status',
    'recording',
    'entry_id',
    'payment_id',
    'reason',
    'updated_at',
  ],

  goals: [
    'id',
    'name',
    'target',
    'due',
    'description',
    'icon',
    'color',
    'priority',
    'wallet_id',
    'created_at',
    'updated_at',
    'archived',
  ],
  allocations: ['id', 'goal_id', 'wallet_id', 'delta', 'created_at'],
  obligations: [
    'id',
    'kind',
    'title',
    'party',
    'principal',
    'opened',
    'due',
    'notes',
    'installment',
    'wallet_id',
    'created_at',
    'updated_at',
    'archived',
  ],
  payments: [
    'id',
    'obligation_id',
    'wallet_id',
    'paid',
    'principal',
    'interest',
    'fee',
    'entry_id',
    'created_at',
    'updated_at',
    'archived',
  ],

  budgets: ['id', 'name', 'archived', 'updated_at'],
  budget_rules: [
    'id',
    'budget_id',
    'start',
    'until',
    'cadence',
    'days',
    'amount',
    'category_id',
    'wallet_id',
    'renew',
    'warnings',
  ],
  budget_alerts: ['id', 'budget_id', 'start', 'threshold'],
  wallets: [
    'id',
    'name',
    'type',
    'opening',
    'icon',
    'color',
    'archived',
    'created_at',
    'updated_at',
  ],
  categories: [
    'id',
    'name',
    'kind',
    'parent_id',
    'position',
    'icon',
    'color',
    'archived',
    'created_at',
    'updated_at',
  ],
  entries: [
    'id',
    'wallet_id',
    'target_id',
    'title',
    'kind',
    'category_id',
    'amount',
    'occurred_at',
    'notes',
    'archived',
    'created_at',
    'updated_at',
  ],
} as const;
export function commitBook(db: Connection, command: Command, revision: number) {
  return atomic(db, async () => {
    const old = await read(db),
      next = applyCommand(old, command, revision);
    for (const table of [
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
    ] as const) {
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
    return next;
  });
}
