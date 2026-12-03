import type { Entry, Kind } from '../types/finance';

function example(
  id: string,
  title: string,
  amount: number,
  day: number,
  category: string,
  kind: Kind = 'expense',
): Entry {
  return {
    id,
    title,
    amount,
    kind,
    occurredAt: Date.UTC(2026, 10, day, 3),
    categoryId: category,
    category,
    wallet: 'Dompet utama',
  };
}
export const homeFixture = [
  example('d6', 'Kopi Tuku', 25000, 28, 'Kuliner'),
  example('d5', 'MRT Jakarta', 15000, 27, 'Transportasi'),
  example('d4', 'Belanja mingguan', 245000, 26, 'Belanja'),
  example('d3', 'Makan siang', 65000, 25, 'Kuliner'),
  example('d2', 'Isi bensin', 150000, 24, 'Transportasi'),
  example('d1', 'Gaji November', 5750000, 23, 'Gaji', 'income'),
];
