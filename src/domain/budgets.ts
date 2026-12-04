import type { Book, Transaction } from '../types/finance.ts';
import type { BudgetCommand, BudgetRule, Cadence } from '../types/budget.ts';
import { DAY, dateKey, periodRange } from './analytics.ts';
import { parseJakarta } from '../utils/jakarta.ts';
import { availableCategory } from './catalog.ts';

export const cadences: Record<Cadence, string> = {
  day: 'Harian',
  week: 'Mingguan',
  month: 'Bulanan',
  year: 'Tahunan',
  custom: 'Rentang khusus',
};
export const thresholds = [50, 75, 90, 100] as const;
const dayOf = (ms: number) => parseJakarta(dateKey(ms) + ' 00:00')!;
function calendar(cadence: Exclude<Cadence, 'custom'>, day: number) {
  const start = periodRange(cadence === 'day' ? 'today' : cadence, day)!.start;
  if (cadence === 'day' || cadence === 'week')
    return { start, end: start + (cadence === 'day' ? 1 : 7) * DAY };
  const local = new Date(start + 7 * 3600000);
  local.setUTCMonth(local.getUTCMonth() + (cadence === 'year' ? 12 : 1));
  return { start, end: local.getTime() - 7 * 3600000 };
}
export type BudgetPeriod = { start: number; end: number; rule: BudgetRule };
function periodOf(rule: BudgetRule, at: number): BudgetPeriod | null {
  if (at < rule.start || (rule.until !== null && at >= rule.until)) return null;
  const span = rule.days * DAY;
  const start = rule.start + Math.floor((at - rule.start) / span) * span;
  const base =
    rule.cadence === 'custom' ? { start, end: start + span } : calendar(rule.cadence, at);
  if (!rule.renew && base.start > rule.start) return null;
  return {
    rule,
    start: Math.max(rule.start, base.start),
    end: Math.min(rule.until ?? Infinity, base.end),
  };
}
export function currentPeriod(book: Book, id: string, at: number) {
  for (const rule of book.budget_rules) {
    if (rule.budget_id === id) {
      const p = periodOf(rule, at);
      if (p) return p;
    }
  }
  return null;
}
export function latestRule(book: Book, id: string) {
  return (
    book.budget_rules
      .filter((r) => r.budget_id === id && r.until !== r.start)
      .sort((a, b) => b.start - a.start)[0] ?? book.budget_rules.find((r) => r.budget_id === id)!
  );
}
// Halaman langsung menuju aturan sebelumnya, termasuk bila anggaran pernah diarsipkan.
export function previousPeriods(book: Book, id: string, before: number, limit = 12) {
  const result: BudgetPeriod[] = [];
  for (const rule of book.budget_rules
    .filter((r) => r.budget_id === id)
    .sort((a, b) => b.start - a.start)) {
    const first = periodOf(rule, rule.start);
    if (!first) continue;
    let cursor = Math.min(before, rule.until ?? Infinity, rule.renew ? Infinity : first.end) - 1;
    while (cursor >= rule.start && result.length < limit) {
      const p = periodOf(rule, cursor);
      if (!p) break;
      if (p.end <= before) result.push(p);
      cursor = p.start - 1;
    }
    if (result.length >= limit) break;
  }
  return result;
}
export function categoryScope(book: Book, root: string) {
  const children = new Map<string, string[]>();
  for (const c of book.categories)
    if (c.parent_id) {
      const group = children.get(c.parent_id) ?? [];
      group.push(c.id);
      children.set(c.parent_id, group);
    }
  const ids = new Set<string>(),
    pending = [root];
  while (pending.length) {
    const id = pending.pop()!;
    if (ids.has(id)) continue;
    ids.add(id);
    for (const child of children.get(id) ?? []) pending.push(child);
  }
  return ids;
}
export function budgetMatcher(book: Book, p: BudgetPeriod) {
  const cats = p.rule.category_id ? categoryScope(book, p.rule.category_id) : null;
  return (e: Transaction) =>
    !e.archived &&
    e.kind === 'expense' &&
    e.occurred_at >= p.start &&
    e.occurred_at < p.end &&
    (!cats || (e.category_id !== null && cats.has(e.category_id))) &&
    (!p.rule.wallet_id || p.rule.wallet_id === e.wallet_id);
}
export function performance(book: Book, p: BudgetPeriod, now: number) {
  const matches = budgetMatcher(book, p);
  let total = 0n;
  for (const e of book.entries)
    if (matches(e)) {
      if (!Number.isSafeInteger(e.amount) || e.amount <= 0)
        throw new Error('Nominal pengeluaran tidak valid.');
      total += BigInt(e.amount);
    }
  if (total > BigInt(Number.MAX_SAFE_INTEGER))
    throw new Error('Jumlah pengeluaran melampaui batas aman.');
  const used = Number(total),
    amount = p.rule.amount,
    remaining = amount - used;
  const reached = thresholds.filter(
    (t, i) => p.rule.warnings & (1 << i) && total * 100n >= BigInt(amount) * BigInt(t),
  );
  const days = Math.max(0, (p.end - Math.max(dayOf(now), p.start)) / DAY);
  return {
    used,
    remaining,
    amount,
    days,
    reached,
    over: Math.max(0, -remaining),
    percent: Number((total * 1000n) / BigInt(amount)) / 10,
    daily: days ? Number(BigInt(Math.max(0, remaining)) / BigInt(days)) : 0,
    status:
      remaining < 0
        ? 'Melebihi anggaran'
        : remaining === 0
          ? 'Batas tercapai'
          : reached.length
            ? 'Ambang tercapai'
            : 'Dalam batas',
  };
}
function check(value: unknown, message: string): asserts value {
  if (!value) throw new Error(message);
}
function cut(book: Book, id: string, day: number) {
  book.budget_rules = book.budget_rules.map((r) =>
    r.budget_id === id && (r.until === null || r.until > day)
      ? { ...r, until: Math.max(r.start, day) }
      : r,
  );
}
function putRule(book: Book, rule: BudgetRule) {
  const id = JSON.stringify([rule.budget_id, rule.start]);
  book.budget_rules = [...book.budget_rules.filter((r) => r.id !== id), { ...rule, id }];
}
export function changeBudget(
  book: Book,
  cmd: Exclude<BudgetCommand, { type: 'budget-alerts' }>,
  now: number,
) {
  const id = cmd.type === 'budget' ? cmd.value.id : cmd.id,
    old = book.budgets.find((b) => b.id === id);
  check(
    id && old?.updated_at === cmd.expectedUpdatedAt,
    'Anggaran telah berubah. Buka kembali formulir.',
  );
  const today = dayOf(now),
    stamp = Math.max(now, (old?.updated_at ?? 0) + 1);
  if (cmd.type === 'budget-archive') {
    check(old && !!old.archived !== cmd.archived, 'Status anggaran telah berubah.');
    const last = latestRule(book, id);
    if (cmd.archived) {
      cut(book, id, today + DAY);
    } else {
      // Arsip berlaku hingga akhir hari WIB. Pulih sebelum batas itu membuka aturan yang sama.
      const resumeCurrent = last.until === today + DAY && periodOf(last, today) !== null;
      putRule(book, { ...last, start: resumeCurrent ? last.start : today, until: null });
    }
    book.budgets = book.budgets.map((b) =>
      b.id === id ? { ...b, updated_at: stamp, archived: Number(cmd.archived) } : b,
    );
    return;
  }
  const v = cmd.value,
    name = v.name.trim(),
    active = currentPeriod(book, id, today);
  const last = old ? latestRule(book, id) : undefined;
  check(
    !old?.archived && name.length > 0 && name.length <= 80,
    'Isi nama anggaran (maksimal 80 karakter).',
  );
  check(Number.isSafeInteger(v.amount) && v.amount > 0, 'Batas harus berupa rupiah bulat positif.');
  check(
    Object.hasOwn(cadences, v.cadence) &&
      typeof v.renew === 'boolean' &&
      Number.isInteger(v.warnings) &&
      v.warnings >= 0 &&
      v.warnings <= 15,
    'Pengaturan periode atau peringatan tidak valid.',
  );
  const cat = book.categories.find((c) => c.id === v.category_id);
  check(
    v.category_id === null ||
      (cat?.kind === 'expense' &&
        (availableCategory(cat, book.categories) || cat.id === last?.category_id)),
    'Pilih kategori pengeluaran aktif.',
  );
  check(
    v.wallet_id === null ||
      book.wallets.some((w) => w.id === v.wallet_id && (!w.archived || w.id === last?.wallet_id)),
    'Pilih dompet aktif.',
  );
  let start: number,
    days = 1;
  if (v.cadence === 'custom') {
    const range = periodRange('custom', now, v.from, v.to);
    check(range, 'Rentang tanggal tidak valid.');
    start = range.start;
    days = (range.end - start) / DAY;
    check(
      !old ||
        start >= today ||
        (active?.start === start && active.rule.cadence === 'custom' && active.rule.days === days),
      'Perubahan jadwal khusus harus dimulai hari ini atau sesudahnya.',
    );
  } else {
    start = old
      ? active?.rule.cadence === v.cadence
        ? active.start
        : today
      : calendar(v.cadence, today).start;
  }
  if (old) cut(book, id, Math.min(start, today));
  putRule(book, {
    id: '',
    budget_id: id,
    start,
    until: null,
    cadence: v.cadence,
    days,
    amount: v.amount,
    category_id: v.category_id,
    wallet_id: v.wallet_id,
    renew: Number(v.renew),
    warnings: v.warnings,
  });
  const definition = { id, name, archived: 0, updated_at: stamp };
  book.budgets = old
    ? book.budgets.map((b) => (b.id === id ? definition : b))
    : [...book.budgets, definition];
}
export function newAlerts(book: Book, now: number) {
  const known = new Set(book.budget_alerts.map((a) => a.id));
  return book.budgets.flatMap((b) => {
    const p = !b.archived && currentPeriod(book, b.id, now);
    if (!p || !p.rule.warnings) return [];
    return performance(book, p, now).reached.flatMap((threshold) => {
      const id = JSON.stringify([b.id, p.start, threshold]);
      return known.has(id) ? [] : [{ id, budget_id: b.id, start: p.start, threshold }];
    });
  });
}
