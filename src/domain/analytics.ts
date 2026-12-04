import type { Entry } from '../types/finance.ts';
import { summarize } from './summary.ts';
import { jakartaInput, parseJakarta } from '../utils/jakarta.ts';

export const periods = {
  today: 'Hari ini',
  week: 'Minggu ini',
  month: 'Bulan ini',
  last: 'Bulan lalu',
  year: 'Tahun ini',
  custom: 'Rentang khusus',
};
export type Period = keyof typeof periods;
export type Interval = 'day' | 'week' | 'month';
export type Range = { start: number; end: number }; // Akhir eksklusif.
export const DAY = 86400000;
export const dateKey = (t: number) => jakartaInput(t).slice(0, 10);
const midnight = (d: string) => parseJakarta(d + ' 00:00');
function monthStart(t: number, offset = 0) {
  const d = new Date(t + 7 * 3600000);
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + offset);
  return midnight(d.toISOString().slice(0, 10))!;
}
function monday(day: number) {
  return day - ((new Date(day + 7 * 3600000).getUTCDay() + 6) % 7) * DAY;
}
export function periodRange(period: Period, now: number, from = '', to = ''): Range | null {
  const key = dateKey(now),
    day = midnight(key)!;
  if (period === 'custom') {
    const start = midnight(from),
      last = midnight(to);
    return start !== null && last !== null && start <= last ? { start, end: last + DAY } : null;
  }
  if (period === 'last') return { start: monthStart(day, -1), end: monthStart(day) };
  const starts = {
    today: day,
    week: monday(day),
    month: monthStart(day),
    year: midnight(key.slice(0, 4) + '-01-01')!,
  };
  return { start: starts[period], end: day + DAY };
}
function bucketStart(day: number, interval: Interval) {
  if (interval === 'month') return monthStart(day);
  return interval === 'week' ? monday(day) : day;
}
export function analyze(
  entries: readonly Entry[],
  range: Range,
  wallet = '',
  category = '',
  interval: Interval = 'day',
) {
  const { start, end } = range;
  if (
    !Number.isSafeInteger(start) ||
    !Number.isSafeInteger(end) ||
    end <= start ||
    (end - start) % DAY !== 0
  )
    throw new RangeError('Rentang tanggal tidak valid.');
  const scoped = entries.filter(
    (e) =>
      (e.kind === 'income' || e.kind === 'expense') &&
      (!wallet || e.walletId === wallet) &&
      (!category || e.categoryId === category),
  );
  const during = (r: Range) =>
    scoped.filter((e) => e.occurredAt >= r.start && e.occurredAt < r.end);
  const selected = during(range);
  const { income, expense, categories } = summarize(selected);
  const wallets = new Map<string, { id: string; name: string; amount: number }>();
  const trend = new Map<number, number>();
  let expenses = 0;
  for (const e of selected) {
    if (e.kind !== 'expense') continue;
    expenses++;
    const id = e.walletId!,
      row = wallets.get(id) ?? { id, name: e.wallet, amount: 0 };
    row.amount += e.amount;
    wallets.set(id, row);
    const bin = bucketStart(midnight(dateKey(e.occurredAt))!, interval);
    trend.set(bin, (trend.get(bin) ?? 0) + e.amount);
  }
  // Bandingkan bulan pada akhir rentang dengan durasi kalender setara bulan sebelumnya.
  const currentStart = monthStart(end - 1),
    previousStart = monthStart(end - 1, -1);
  const fullMonth = end === monthStart(end - 1, 1);
  const previousEnd = fullMonth
    ? currentStart
    : Math.min(currentStart, previousStart + end - currentStart);
  const current = summarize(during({ start: currentStart, end })),
    previous = summarize(during({ start: previousStart, end: previousEnd }));
  const days = BigInt((end - start) / DAY);
  return {
    income,
    expense,
    net: income - expense,
    count: selected.length,
    expenses,
    incomes: selected.length - expenses,
    daily: Number((2n * BigInt(expense) + days) / (2n * days)),
    savingsRate: income > 0 ? ((income - expense) / income) * 100 : null,
    categories,
    wallets: [...wallets.values()].sort((a, b) => b.amount - a.amount || a.id.localeCompare(b.id)),
    comparison: { current, previous, currentStart, previousStart, previousEnd },
    trend,
  };
}
// Selalu sertakan interval tanpa transaksi. Batasi jumlah titik per halaman grafik.
export function trendPage(
  range: Range,
  interval: Interval,
  totals: Map<number, number>,
  pageEnd = range.end,
) {
  const bins: { start: number; end: number; amount: number }[] = [];
  let end = Math.min(range.end, pageEnd);
  while (end > range.start && bins.length < 12) {
    const key = bucketStart(midnight(dateKey(end - 1))!, interval);
    bins.unshift({ start: Math.max(range.start, key), end, amount: totals.get(key) ?? 0 });
    end = key;
  }
  return bins;
}
