import { periodRange } from '../domain/analytics.ts';
import { summarize } from '../domain/summary.ts';
import type { Entry } from '../types/finance.ts';
import { dateKey } from '../utils/jakarta.ts';

const short = new Intl.DateTimeFormat('id-ID', { month: 'short', timeZone: 'Asia/Jakarta' });
const full = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });

export function homeMonths(entries: readonly Entry[], today: number) {
  const current = periodRange('month', today)!;
  const months = [current];
  for (let i = 1; i < 6; i++) months.unshift(periodRange('last', months[0].start)!);
  const buckets = new Map(months.map(({ start }) => [dateKey(start).slice(0, 7), [] as Entry[]]));
  for (const entry of entries) {
    if (entry.occurredAt < months[0].start || entry.occurredAt >= current.end) continue;
    if (entry.kind === 'income' || entry.kind === 'expense')
      buckets.get(dateKey(entry.occurredAt).slice(0, 7))!.push(entry);
  }
  return months.map(({ start }) => {
    const rows = buckets.get(dateKey(start).slice(0, 7))!;
    const { income, expense } = summarize(rows);
    return { month: short.format(start), period: full.format(start), income, expense, count: rows.length };
  });
}
