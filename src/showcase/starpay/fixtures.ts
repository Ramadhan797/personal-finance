import type { Entry } from '../../types/finance';
import { DAY, analyze, dateKey, periodRange } from '../../domain/analytics';
import { parseJakarta } from '../../utils/jakarta';

export const categories = [
  { id: 'salary', name: 'Pekerjaan', icon: 'briefcase-business' },
  { id: 'food', name: 'Makanan dan minuman', icon: 'utensils' },
  { id: 'transport', name: 'Transportasi', icon: 'car-front' },
  { id: 'bill', name: 'Tagihan', icon: 'receipt-text' },
  { id: 'health', name: 'Kesehatan', icon: 'heart-pulse' },
] as const;

export const wallets = [
  { id: 'daily', name: 'Dompet harian', opening: 3_400_000, reserved: 1_200_000, variant: 'lavender' },
  { id: 'saving', name: 'Tabungan', opening: 2_700_000, reserved: 1_850_000, variant: 'peach' },
] as const;

function entry(title: string, amount: number, date: string, kind: Entry['kind'],
  categoryId: string, walletId = 'daily', targetId?: string): Entry {
  return {
    id: title, title, amount, kind, walletId, targetId, categoryId,
    category: categories.find(({ id }) => id === categoryId)?.name ?? 'Transfer',
    wallet: wallets.find(({ id }) => id === walletId)!.name,
    occurredAt: parseJakarta(date + ' 12:00')!,
  };
}

export const entries = [
  entry('Makan siang', 78_000, '2026-12-22', 'expense', 'food'),
  entry('Transportasi kerja', 164_000, '2026-12-21', 'expense', 'transport'),
  entry('Honor proyek', 2_250_000, '2026-12-17', 'income', 'salary'),
  entry('Isi tabungan', 750_000, '2026-12-16', 'transfer', '', 'daily', 'saving'),
  entry('Makan bersama', 386_000, '2026-12-15', 'expense', 'food'),
  entry('Belanja dapur', 226_000, '2026-12-11', 'expense', 'food'),
  entry('Tagihan internet', 495_000, '2026-12-10', 'expense', 'bill'),
  entry('Obat', 17_000, '2026-12-09', 'expense', 'health'),
  entry('Gaji Desember', 7_500_000, '2026-12-04', 'income', 'salary'),
  entry('Sewa bulanan', 3_150_000, '2026-12-03', 'expense', 'bill'),
  entry('Transportasi awal bulan', 180_000, '2026-12-02', 'expense', 'transport'),
  entry('Sewa November', 3_150_000, '2026-11-05', 'expense', 'bill'),
  entry('Proyek November', 2_400_000, '2026-11-04', 'income', 'salary', 'saving'),
];

export const demoDay = parseJakarta('2026-12-22 12:00')!;
export const goal = { name: 'Dana darurat', value: 1_850_000, target: 5_000_000 };

export function report(period: 'month' | 'last', wallet = '', category = '') {
  const range = periodRange(period, demoDay)!;
  const summary = analyze(entries, range, wallet, category);
  // Consecutive date ranges partition the selected WIB month.
  const buckets = [1, 9, 17, 25].flatMap((day) => {
    const start = range.start + (day - 1) * DAY;
    if (start >= range.end) return [];
    const end = Math.min(start + 8 * DAY, range.end);
    const { income, expense } = analyze(entries, { start, end }, wallet, category);
    return [{ label: `${day}–${dateKey(end - 1).slice(-2)}`, income, expense }];
  });
  return { ...summary, buckets };
}

export const month = report('month');
