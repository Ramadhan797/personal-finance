import type { Entry } from '../types/finance.ts';

export function summarize(entries: readonly Entry[]) {
  let income = 0;
  let expense = 0;
  const categories = new Map<string, { id: string; name: string; amount: number }>();
  for (const entry of entries) {
    if (!Number.isSafeInteger(entry.amount) || entry.amount <= 0)
      throw new RangeError('Nominal tidak valid.');
    if (entry.kind === 'income') income += entry.amount;
    else {
      expense += entry.amount;
      const category = categories.get(entry.categoryId) ?? {
        id: entry.categoryId,
        name: entry.category,
        amount: 0,
      };
      category.amount += entry.amount;
      categories.set(category.id, category);
    }
    if (!Number.isSafeInteger(income) || !Number.isSafeInteger(expense))
      throw new RangeError('Total di luar jangkauan.');
  }
  return {
    income,
    expense,
    balance: income - expense,
    categories: [...categories.values()].sort(
      (a, b) => b.amount - a.amount || a.id.localeCompare(b.id),
    ),
  };
}
