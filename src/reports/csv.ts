import type { Book } from '../types/finance.ts';
import { dateKey, type Range } from '../domain/analytics.ts';
import { overview } from '../domain/summary.ts';
import { currentPeriod, performance } from '../domain/budgets.ts';
import { goalStats } from '../domain/savings.ts';
import { outstanding, debtStatus } from '../domain/obligations.ts';
import { latest } from '../domain/recurrence.ts';
import { intervalText, kindLabels, scheduleStatus } from '../domain/scheduleView.ts';
import { movementLabels } from '../domain/catalog.ts';

export const reports = {
  transactions: 'Transaksi',
  wallets: 'Ringkasan dompet',
  budgets: 'Anggaran',
  goals: 'Target tabungan',
  debts: 'Utang',
  receivables: 'Piutang',
  schedules: 'Jadwal berulang',
};
export type Report = keyof typeof reports;
export type Cell = string | number;
export function encodeCsv(rows: Cell[][]) {
  function field(v: Cell) {
    if (typeof v === 'number') {
      if (!Number.isSafeInteger(v)) throw new Error('Nominal di luar batas aman.');
      return String(v);
    }
    const text = /^[\s\p{C}]*[=+@\-＝＋＠－]|^[\t\r\n]/u.test(v) ? "'" + v : v;
    return '"' + text.replaceAll('"', '""') + '"';
  }
  return '\uFEFF' + rows.map((row) => row.map(field).join(',')).join('\r\n') + '\r\n';
}
export function reportCsv(
  b: Book,
  kind: Report,
  now: number,
  range: Range | null,
  wallet = '',
  category = '',
) {
  return encodeCsv(reportRows(b, kind, now, range, wallet, category));
}

export function reportRows(
  b: Book,
  kind: Report,
  now: number,
  range: Range | null,
  wallet = '',
  category = '',
  snapshot?: ReturnType<typeof overview>,
) {
  const rows: Cell[][] = [];
  const names = new Map(b.wallets.map((w) => [w.id, w.name]));
  const cats = new Map(b.categories.map((c) => [c.id, c.name]));
  const wname = (id: string | null) => names.get(id ?? '') ?? '';
  const matches = (w: string | null, c: string | null) =>
    (!wallet || wallet === w) && (!category || category === c);
  switch (kind) {
    case 'transactions': {
      if (!range) throw new Error('Rentang tanggal tidak valid.');
      const summary = snapshot ?? overview(b);
      rows.push([
        'Tanggal WIB',
        'Judul',
        'Jenis',
        'Dompet',
        'Dompet tujuan',
        'Kategori',
        'Nominal (Rp)',
        'Pemasukan biasa (Rp)',
        'Pengeluaran biasa (Rp)',
      ]);
      for (const e of summary.entries) {
        if (
          e.occurredAt < range.start ||
          e.occurredAt >= range.end ||
          (wallet && wallet !== e.walletId && wallet !== e.targetId) ||
          (category && category !== e.categoryId)
        )
          continue;
        rows.push([
          dateKey(e.occurredAt),
          e.title,
          movementLabels[e.kind],
          e.wallet,
          wname(e.targetId),
          cats.get(e.categoryId) ?? '',
          e.amount,
          e.kind === 'income' ? e.amount : 0,
          e.kind === 'expense' ? e.amount : 0,
        ]);
      }
      for (const m of summary.movements) {
        if (
          category ||
          (wallet && wallet !== m.walletId) ||
          m.day < dateKey(range.start) ||
          m.day > dateKey(range.end - 1)
        )
          continue;
        rows.push([
          m.day,
          m.title,
          m.amount > 0 ? 'Pokok masuk' : 'Pokok keluar',
          wname(m.walletId),
          '',
          '',
          Math.abs(m.amount),
          0,
          0,
        ]);
      }
      break;
    }
    case 'wallets': {
      const { balances } = snapshot ?? overview(b);
      rows.push(['Dompet', 'Status', 'Saldo awal (Rp)', 'Saldo saat ekspor (Rp)']);
      for (const w of b.wallets)
        if (!wallet || w.id === wallet)
          rows.push([
            w.name,
            w.archived ? 'Diarsipkan' : 'Aktif',
            w.opening,
            balances.get(w.id) ?? 0,
          ]);
      break;
    }
    case 'budgets':
      rows.push([
        'Anggaran periode berjalan',
        'Mulai WIB',
        'Akhir WIB',
        'Cakupan dompet',
        'Cakupan kategori',
        'Batas (Rp)',
        'Terpakai (Rp)',
        'Sisa (Rp)',
      ]);
      for (const item of b.budgets) {
        const p = currentPeriod(b, item.id, now);
        if (!p || !matches(p.rule.wallet_id, p.rule.category_id)) continue;
        const v = performance(b, p, now);
        rows.push([
          item.name,
          dateKey(p.start),
          dateKey(p.end - 1),
          wname(p.rule.wallet_id) || 'Semua',
          cats.get(p.rule.category_id ?? '') ?? 'Semua',
          v.amount,
          v.used,
          v.remaining,
        ]);
      }
      break;
    case 'goals':
      rows.push([
        'Target',
        'Dompet terkait',
        'Tenggat',
        'Status',
        'Sasaran (Rp)',
        'Terkumpul saat ekspor (Rp)',
        'Sisa (Rp)',
      ]);
      for (const g of b.goals)
        if (!wallet || g.wallet_id === wallet) {
          const v = goalStats(b, g, now);
          rows.push([
            g.name,
            wname(g.wallet_id),
            g.due ?? '',
            v.status,
            g.target,
            v.saved,
            v.remaining,
          ]);
        }
      break;
    case 'debts':
    case 'receivables':
      rows.push([
        'Judul',
        'Pihak',
        'Dompet pencairan',
        'Tanggal awal',
        'Jatuh tempo',
        'Status',
        'Pokok awal (Rp)',
        'Sisa pokok saat ekspor (Rp)',
      ]);
      for (const o of b.obligations)
        if (
          o.kind === (kind === 'debts' ? 'debt' : 'receivable') &&
          (!wallet || o.wallet_id === wallet)
        )
          rows.push([
            o.title,
            o.party,
            wname(o.wallet_id),
            o.opened,
            o.due ?? '',
            debtStatus(b, o, now),
            o.principal,
            outstanding(b, o),
          ]);
      break;
    case 'schedules':
      rows.push([
        'Jadwal',
        'Jenis',
        'Dompet',
        'Kategori',
        'Interval',
        'Status',
        'Nominal terjadwal tanpa bunga (Rp)',
        'Bunga (Rp)',
        'Biaya (Rp)',
      ]);
      for (const s of b.schedules) {
        const r = latest(b, s.id);
        if (r && matches(r.wallet_id, r.category_id))
          rows.push([
            r.title,
            kindLabels[r.kind],
            wname(r.wallet_id),
            cats.get(r.category_id ?? '') ?? '',
            intervalText(r),
            scheduleStatus(b, s),
            r.amount,
            r.interest,
            r.fee,
          ]);
      }
  }
  return rows;
}
