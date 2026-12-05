import type { Book, Entry, Wallet } from '../types/finance.ts';
import { obligationBalances } from './obligations.ts';
import { movementLabels } from './catalog.ts';

function safe(value: bigint): number {
  const n = Number(value);
  if (!Number.isSafeInteger(n)) throw new RangeError('Total rupiah melampaui batas aman.');
  return n;
}
export function summarize(
  entries: readonly Entry[],
  wallets: readonly Wallet[] = [],
  principalDeltas?: Map<string, bigint>,
) {
  let income = 0n,
    expense = 0n;
  const amounts = new Map(
    wallets.map((w) => [w.id, BigInt(w.opening) + (principalDeltas?.get(w.id) ?? 0n)]),
  );
  const groups = new Map<string, { id: string; name: string; amount: number }>();
  function post(id: string, delta: bigint) {
    amounts.set(id, (amounts.get(id) ?? 0n) + delta);
  }
  for (const e of entries) {
    if (!Number.isSafeInteger(e.amount) || e.amount <= 0)
      throw new RangeError('Nominal tidak valid.');
    const amount = BigInt(e.amount),
      wallet = e.walletId ?? e.wallet;
    if (e.kind === 'income') income += amount;
    if (e.kind === 'expense') {
      expense += amount;
      const c = groups.get(e.categoryId) ?? { id: e.categoryId, name: e.category, amount: 0 };
      c.amount = safe(BigInt(c.amount) + amount);
      groups.set(c.id, c);
    }
    post(wallet, e.kind === 'income' || e.kind === 'increase' ? amount : -amount);
    if (e.kind === 'transfer' && e.targetId) post(e.targetId, amount);
  }
  const balances = new Map([...amounts].map(([id, n]) => [id, safe(n)]));
  return {
    income: safe(income),
    expense: safe(expense),
    balance: safe([...amounts.values()].reduce((a, b) => a + b, 0n)),
    balances,
    categories: [...groups.values()].sort(
      (a, b) => b.amount - a.amount || a.id.localeCompare(b.id),
    ),
  };
}
export function overview(book: Book) {
  const wallets = new Map(book.wallets.map((w) => [w.id, w.name]));
  const categories = new Map(book.categories.map((c) => [c.id, c.name]));
  const entries = book.entries
    .filter((t) => !t.archived)
    .map((t) => ({
      id: t.id,
      kind: t.kind,
      amount: t.amount,
      occurredAt: t.occurred_at,
      title: t.title,
      categoryId: t.category_id ?? '',
      category: categories.get(t.category_id ?? '') ?? movementLabels[t.kind],
      wallet: wallets.get(t.wallet_id) ?? '',
      walletId: t.wallet_id,
      targetId: t.target_id,
    }))
    .sort((a, b) => b.occurredAt - a.occurredAt || a.id.localeCompare(b.id));
  const { walletDeltas, movements, debts, receivables } = obligationBalances(book);
  return {
    ...summarize(entries, book.wallets, walletDeltas),
    entries,
    movements,
    debts,
    receivables,
  };
}
