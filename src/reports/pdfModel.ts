import { analyze, dateKey, type Range } from '../domain/analytics.ts';
import { addDays, dueAt, indexFrom, latest } from '../domain/recurrence.ts';
import { kindLabels, totalAmount } from '../domain/scheduleView.ts';
import { overview } from '../domain/summary.ts';
import type { Book } from '../types/finance.ts';
import { reportRows, type Cell, type Report } from './csv.ts';

export interface Section {
  title: string;
  weights: number[];
  rows: Cell[][];
}

export function pdfModel(
  book: Book,
  range: Range,
  now: number,
  wallet: string,
  category: string,
  detail: boolean,
) {
  const snapshot = overview(book);
  const activity = analyze(snapshot.entries, range, wallet, category);
  const sections: Section[] = [
    {
      title: 'Aktivitas periode',
      weights: [2, 1],
      rows: [
        ['Indikator', 'Jumlah'],
        ['Pemasukan', activity.income],
        ['Pengeluaran', activity.expense],
        ['Arus kas bersih', activity.net],
      ],
    },
    {
      title: 'Komposisi pengeluaran periode',
      weights: [2, 1, 1],
      rows: [
        ['Kategori', 'Pengeluaran', 'Porsi'],
        ...activity.categories.map(({ name, amount }) => [
          name,
          amount,
          (amount / activity.expense).toLocaleString('id-ID', {
            style: 'percent',
            maximumFractionDigits: 1,
          }),
        ]),
      ],
    },
  ];

  function add(
    kind: Report,
    title: string,
    indices: number[],
    weights: number[],
    categoryScope = '',
  ) {
    const rows = reportRows(book, kind, now, range, wallet, categoryScope, snapshot);
    sections.push({ title, weights, rows: rows.map((row) => indices.map((i) => row[i])) });
  }
  add('wallets', 'Saldo dompet saat ekspor', [0, 1, 3], [3, 2, 2]);
  add(
    'budgets',
    'Anggaran periode berjalan',
    [0, 1, 2, 5, 6, 7],
    [2, 1, 1, 1.6, 1.6, 1.6],
    category,
  );
  add('goals', 'Target tabungan saat ekspor', [0, 2, 3, 4, 5, 6], [2, 1, 1.1, 1.6, 1.6, 1.6]);
  add('debts', 'Utang saat ekspor', [0, 1, 4, 6, 7], [2, 1.5, 1, 1.5, 1.5]);
  add('receivables', 'Piutang saat ekspor', [0, 1, 4, 6, 7], [2, 1.5, 1, 1.5, 1.5]);
  const tomorrow = addDays(dateKey(now), 1);
  const planned: Cell[][] = [['Jadwal', 'Jenis', 'Tanggal WIB', 'Nominal rencana']];
  for (const schedule of book.schedules) {
    if (schedule.status !== 'active') continue;
    const rule = latest(book, schedule.id);
    if (
      !rule ||
      (wallet && rule.wallet_id !== wallet) ||
      (category && rule.category_id !== category)
    )
      continue;
    const first = tomorrow > rule.effective ? tomorrow : rule.effective;
    const due = dueAt(rule, Math.max(rule.cursor, indexFrom(rule, first)));
    if (due) planned.push([rule.title, kindLabels[rule.kind], due, totalAmount(rule)]);
  }
  sections.push({
    title: 'Proyeksi · kejadian berikutnya per jadwal',
    weights: [3, 1.5, 1.5, 2],
    rows: planned,
  });
  if (detail)
    add(
      'transactions',
      'Rincian aktivitas periode',
      [0, 1, 2, 3, 4, 5, 6],
      [1.1, 2.3, 1.3, 1.2, 1.2, 1.3, 1.7],
      category,
    );
  return {
    period: dateKey(range.start) + ' sampai ' + dateKey(range.end - 1) + ' WIB',
    generated: dateKey(now) + ' WIB',
    wallet: book.wallets.find((w) => w.id === wallet)?.name ?? 'Semua',
    category: book.categories.find((c) => c.id === category)?.name ?? 'Semua',
    sections,
  };
}
