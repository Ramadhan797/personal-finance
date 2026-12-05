import type { Book } from '../types/finance.ts';
import type { Goal, SavingsCommand, PlanRecord } from '../types/planning.ts';
import { DAY, dateKey } from './analytics.ts';
import { overview } from './summary.ts';
import { parseJakarta } from '../utils/jakarta.ts';

export function ensure(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(message);
}
export function safeMoney(v: bigint) {
  const n = Number(v);
  ensure(Number.isSafeInteger(n), 'Jumlah rupiah melampaui batas aman.');
  return n;
}
export function validDay(day: string) {
  return parseJakarta(day + ' 00:00') !== null;
}
export function version(row: PlanRecord | undefined, expected: number | undefined) {
  ensure(row?.updated_at === expected, 'Data berubah. Buka kembali formulir.');
}
export function put<T extends { id: string }>(rows: T[], row: T) {
  return [...rows.filter((r) => r.id !== row.id), row];
}
export function reserved(book: Book, goal?: string, wallet?: string) {
  return safeMoney(
    book.allocations.reduce(
      (s, a) =>
        (!goal || a.goal_id === goal) && (!wallet || a.wallet_id === wallet)
          ? s + BigInt(a.delta)
          : s,
      0n,
    ),
  );
}
export function funds(book: Book, balance: number, wallet?: string) {
  const allocated = reserved(book, undefined, wallet),
    free = safeMoney(BigInt(balance) - BigInt(allocated));
  return { allocated, free, shortfall: allocated ? Math.max(0, -free) : 0 };
}
export function goalStats(book: Book, g: Goal, now: number) {
  const saved = reserved(book, g.id),
    remaining = Math.max(0, g.target - saved),
    today = dateKey(now);
  const days = g.due
    ? (parseJakarta(g.due + ' 00:00')! - parseJakarta(today + ' 00:00')!) / DAY
    : null;
  const month = (d: string) => Number(d.slice(0, 4)) * 12 + Number(d.slice(5, 7));
  const months = g.due ? Math.max(1, month(g.due) - month(today) + 1) : 0;
  return {
    saved,
    remaining,
    percent: Number((BigInt(saved) * 1000n) / BigInt(g.target)) / 10,
    days,
    monthly:
      months && (days! >= 0 || !remaining)
        ? Number((BigInt(remaining) + BigInt(months) - 1n) / BigInt(months))
        : null,
    status: g.archived
      ? 'Diarsipkan'
      : !remaining
        ? 'Tercapai'
        : days !== null && days < 0
          ? 'Lewat tenggat'
          : 'Aktif',
  };
}
export function changeSavings(book: Book, c: SavingsCommand, now: number) {
  if (c.type === 'allocation') {
    const v = c.value,
      g = book.goals.find((g) => g.id === v.goal_id),
      w = book.wallets.find((w) => w.id === v.wallet_id);
    ensure(
      g && w && v.id && !book.allocations.some((a) => a.id === v.id),
      'Alokasi tidak tersedia atau sudah dicatat.',
    );
    ensure(Number.isSafeInteger(v.delta) && v.delta !== 0, 'Nominal alokasi tidak valid.');
    if (v.delta > 0) {
      ensure(!g.archived && !w.archived, 'Pilih target dan dompet aktif.');
      ensure(
        v.delta <= funds(book, overview(book).balances.get(w.id)!, w.id).free,
        'Dana bebas dompet tidak mencukupi.',
      );
    } else
      ensure(
        -v.delta <= reserved(book, g.id, w.id),
        'Penarikan melebihi alokasi target di dompet ini.',
      );
    book.allocations = [...book.allocations, { ...v, created_at: now }];
    return;
  }
  const id = c.type === 'goal' ? c.value.id : c.id,
    old = book.goals.find((g) => g.id === id);
  version(old, c.expectedUpdatedAt);
  const updated_at = Math.max(now, (old?.updated_at ?? 0) + 1);
  if (c.type === 'goal-status') {
    ensure(old && !!old.archived !== c.archived, 'Status target telah berubah.');
    book.goals = put(book.goals, { ...old, updated_at, archived: Number(c.archived) });
    return;
  }
  const v = c.value,
    name = v.name.trim();
  ensure(id && name && name.length <= 80 && !old?.archived, 'Periksa nama dan status target.');
  ensure(
    Number.isSafeInteger(v.target) && v.target > 0,
    'Target wajib berupa rupiah bulat positif.',
  );
  ensure(!v.due || validDay(v.due), 'Tanggal target tidak valid.');
  ensure(
    v.icon.trim() &&
      v.icon.length <= 32 &&
      /^#[a-f0-9]{6}$/i.test(v.color) &&
      ['low', 'normal', 'high'].includes(v.priority) &&
      v.description.length <= 2000,
    'Periksa ikon, warna, prioritas dan deskripsi.',
  );
  ensure(
    v.wallet_id === null ||
      book.wallets.some((w) => w.id === v.wallet_id && (!w.archived || old?.wallet_id === w.id)),
    'Pilih dompet aktif.',
  );
  book.goals = put(book.goals, {
    ...v,
    name,
    updated_at,
    created_at: old?.created_at ?? now,
    archived: 0,
  });
}
