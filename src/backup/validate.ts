import { columns } from '../database/bookColumns.ts';
import type { Book } from '../types/finance.ts';
import { nameKey, walletTypes, movementLabels } from '../domain/catalog.ts';
import { overview } from '../domain/summary.ts';
import { validDay, safeMoney } from '../domain/planValidation.ts';
import { parseJakarta, dateKey } from '../utils/jakarta.ts';
import { DAY } from '../domain/analytics.ts';
import { occurrenceId, intervals, dueAt, indexFrom } from '../domain/recurrence.ts';

export function valid(ok: unknown): asserts ok {
  if (!ok) throw new Error('Struktur atau hubungan data cadangan tidak valid.');
}
export function exact(
  value: unknown,
  keys: readonly string[],
): asserts value is Record<string, unknown> {
  valid(
    value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      Object.keys(value).length === keys.length &&
      keys.every((k) => Object.hasOwn(value, k)),
  );
}
const tables = Object.keys(columns) as (keyof typeof columns)[];
const numeric = new Set(
  'amount created_at updated_at archived issued cursor subscription interest fee step automatic lead target delta principal installment start days renew warnings threshold opening position occurred_at'.split(
    ' ',
  ),
);
const nullable = new Set(
  'parent_id target_id category_id wallet_id obligation_id due ends until recording entry_id payment_id'.split(
    ' ',
  ),
);
function unique(values: string[]) {
  valid(new Set(values).size === values.length);
}
function index<T extends { id: string }>(rows: T[]) {
  return new Map(rows.map((row) => [row.id, row]));
}
export function validateBook(value: unknown): Book {
  exact(value, [...tables, 'onboarded', 'revision']);
  valid(
    typeof value.onboarded === 'boolean' &&
      Number.isSafeInteger(value.revision) &&
      Number(value.revision) >= 0,
  );
  for (const t of tables) {
    const rows = value[t];
    valid(Array.isArray(rows));
    for (const row of rows) {
      exact(row, columns[t]);
      for (const [k, v] of Object.entries(row)) {
        if (v === null) {
          valid(nullable.has(k) || (t === 'categories' && ['icon', 'color'].includes(k)));
          continue;
        }
        if (numeric.has(k) || (t === 'budget_rules' && k === 'until')) {
          valid(typeof v === 'number' && Number.isSafeInteger(v));
          if (['archived', 'subscription', 'automatic', 'renew'].includes(k))
            valid(v === 0 || v === 1);
        } else valid(typeof v === 'string');
        if (k === 'id' || k.endsWith('_id'))
          valid(typeof v === 'string' && v.trim().length > 0 && v.length <= 4096);
        if (['name', 'title', 'party'].includes(k))
          valid(typeof v === 'string' && v.trim().length > 0);
        if (
          ['opened', 'due', 'paid', 'effective', 'anchor', 'ends'].includes(k) ||
          (k === 'until' && t === 'schedule_rules')
        )
          valid(typeof v === 'string' && validDay(v));
        if (
          ['created_at', 'updated_at', 'occurred_at', 'issued', 'start'].includes(k) ||
          (k === 'until' && t === 'budget_rules')
        )
          valid(Number.isFinite(new Date(Number(v)).getTime()));
      }
    }
    unique(rows.map((row) => row.id));
  }
  const b = value as unknown as Book;
  const wallets = index(b.wallets),
    cats = index(b.categories),
    entries = index(b.entries),
    goals = index(b.goals),
    obs = index(b.obligations),
    payments = index(b.payments),
    budgets = index(b.budgets),
    sched = index(b.schedules),
    rules = index(b.schedule_rules);
  valid(!b.onboarded || wallets.size > 0);
  unique(b.wallets.map((w) => nameKey(w.name)));
  for (const w of b.wallets) valid(w.opening >= 0 && Object.hasOwn(walletTypes, w.type));
  unique(b.categories.map((c) => JSON.stringify([c.kind, c.parent_id, nameKey(c.name)])));
  const visited = new Set<string>();
  for (const c of b.categories) {
    valid(['expense', 'income'].includes(c.kind) && c.position >= 0);
    let node = c;
    const path = new Set<string>();
    while (!visited.has(node.id)) {
      valid(!path.has(node.id));
      path.add(node.id);
      if (node.parent_id === null) break;
      const parent = cats.get(node.parent_id);
      valid(parent && parent.kind === c.kind);
      node = parent;
    }
    for (const id of path) visited.add(id);
  }
  for (const e of b.entries) {
    valid(e.amount > 0 && wallets.has(e.wallet_id) && Object.hasOwn(movementLabels, e.kind));
    valid(
      e.kind === 'transfer'
        ? e.target_id !== e.wallet_id && wallets.has(e.target_id!)
        : e.target_id === null,
    );
    valid(
      e.kind === 'expense' || e.kind === 'income'
        ? cats.get(e.category_id!)?.kind === e.kind
        : e.category_id === null,
    );
  }
  for (const g of b.goals)
    valid(
      g.target > 0 &&
        ['low', 'normal', 'high'].includes(g.priority) &&
        (!g.wallet_id || wallets.has(g.wallet_id)),
    );
  const allocated = new Map<string, bigint>();
  for (const a of b.allocations) {
    valid(a.delta !== 0 && goals.has(a.goal_id) && wallets.has(a.wallet_id));
    for (const k of [[a.goal_id, a.wallet_id], [a.goal_id], [null, a.wallet_id], []].map((v) =>
      JSON.stringify(v),
    ))
      allocated.set(k, (allocated.get(k) ?? 0n) + BigInt(a.delta));
  }
  for (const amount of allocated.values()) valid(safeMoney(amount) >= 0);
  const left = new Map(b.obligations.map((o) => [o.id, o.principal]));
  for (const o of b.obligations)
    valid(
      ['debt', 'receivable'].includes(o.kind) &&
        o.principal > 0 &&
        o.installment >= 0 &&
        (!o.due || o.due >= o.opened) &&
        (!o.wallet_id || wallets.has(o.wallet_id)),
    );
  unique(b.payments.flatMap((p) => (p.entry_id ? [p.entry_id] : [])));
  for (const p of b.payments) {
    const o = obs.get(p.obligation_id);
    valid(
      o &&
        wallets.has(p.wallet_id) &&
        p.paid >= o.opened &&
        p.principal >= 0 &&
        p.interest >= 0 &&
        p.fee >= 0,
    );
    const charge = p.interest + p.fee;
    valid(Number.isSafeInteger(charge + p.principal) && charge + p.principal > 0);
    if (charge || p.entry_id) {
      const e = entries.get(p.entry_id!);
      valid(e && e.id === 'pembayaran:' + p.id && e.archived === (charge ? p.archived : 1));
      if (charge)
        valid(
          e.amount === charge &&
            e.occurred_at === parseJakarta(p.paid + ' 00:00') &&
            e.wallet_id === p.wallet_id &&
            e.kind === (o.kind === 'debt' ? 'expense' : 'income'),
        );
    }
    if (!p.archived) {
      const n = left.get(o.id)! - p.principal;
      valid(n >= 0);
      left.set(o.id, n);
    }
  }
  const isBudgetDay = (ms: number) => parseJakarta(dateKey(ms) + ' 00:00') === ms;
  unique(b.budget_rules.map((r) => JSON.stringify([r.budget_id, r.start])));
  const budgetOwners = new Set(b.budget_rules.map((r) => r.budget_id));
  for (const bgt of b.budgets) valid(budgetOwners.has(bgt.id));
  for (const r of b.budget_rules)
    valid(
      budgets.has(r.budget_id) &&
        isBudgetDay(r.start) &&
        (r.until === null || isBudgetDay(r.until)) &&
        Number.isFinite(new Date(r.start + r.days * DAY).getTime()) &&
        r.id === JSON.stringify([r.budget_id, r.start]) &&
        r.amount > 0 &&
        r.days >= 1 &&
        r.warnings >= 0 &&
        r.warnings <= 15 &&
        ['day', 'week', 'month', 'year', 'custom'].includes(r.cadence) &&
        (r.until === null || r.until >= r.start) &&
        (!r.category_id || cats.get(r.category_id)?.kind === 'expense') &&
        (!r.wallet_id || wallets.has(r.wallet_id)),
    );
  unique(b.budget_alerts.map((a) => JSON.stringify([a.budget_id, a.start, a.threshold])));
  for (const a of b.budget_alerts)
    valid(
      budgets.has(a.budget_id) && isBudgetDay(a.start) &&
      [50, 75, 90, 100].includes(a.threshold) &&
      a.id === JSON.stringify([a.budget_id, a.start, a.threshold]),
    );
  unique(b.schedule_rules.map((r) => JSON.stringify([r.schedule_id, r.issued])));
  const owners = new Set(b.schedule_rules.map((r) => r.schedule_id));
  for (const s of b.schedules)
    valid(['active', 'paused', 'archived'].includes(s.status) && owners.has(s.id));
  for (const r of b.schedule_rules) {
    valid(
      sched.has(r.schedule_id) &&
        wallets.has(r.wallet_id) &&
        Object.hasOwn(intervals, r.frequency) &&
        r.step >= 1 &&
        r.step <= 999 &&
        r.lead >= 0 &&
        r.lead <= 365 &&
        r.cursor >= 0 &&
        r.cursor <= 4000000 &&
        (!r.ends || r.ends >= r.anchor),
    );
    valid(
      ['income', 'expense', 'installment'].includes(r.kind) &&
        (!r.subscription || r.kind === 'expense') &&
        r.amount >= 0 &&
        r.fee >= 0 &&
        r.interest >= 0 &&
        r.amount + r.fee + r.interest > 0 &&
        Number.isSafeInteger(r.amount + r.fee + r.interest),
    );
    const o = obs.get(r.obligation_id!);
    if (r.kind === 'installment')
      valid(
        o &&
          (!r.category_id ||
            cats.get(r.category_id)?.kind === (o.kind === 'debt' ? 'expense' : 'income')) &&
          (!(r.fee + r.interest) || r.category_id),
      );
    else
      valid(
        r.obligation_id === null &&
          r.interest === 0 &&
          r.fee === 0 &&
          cats.get(r.category_id!)?.kind === r.kind,
      );
  }
  const activeRules=new Set<string>();
  const materialized=new Map<string,number>();
  const previous=new Map<string,typeof b.schedule_rules[number]>();
  for(const r of [...b.schedule_rules].sort((a,b)=>a.issued-b.issued)){
    const prev=previous.get(r.schedule_id);
    valid(!prev || (prev.until!==null && prev.until<=r.effective));
    previous.set(r.schedule_id,r);
    if(!r.until)activeRules.add(r.schedule_id);
    valid(r.anchor>='0100-01-01');
  }
  for(const s of b.schedules)valid((s.status==='active')===activeRules.has(s.id));
  const links = new Set<string>();
  for (const e of b.occurrences) {
    const r = rules.get(e.rule_id);
    valid(r && r.schedule_id === e.schedule_id && e.id === occurrenceId(e.schedule_id, e.due));
    const position=indexFrom(r,e.due);
    valid(position<r.cursor && dueAt(r,position)===e.due);
    materialized.set(r.id,(materialized.get(r.id)??0)+1);
    if (e.status === 'recorded' || e.status === 'cancelled') {
      valid(e.recording === 'auto' || e.recording === 'manual');
      const id = 'jadwal:' + e.id;
      const row = r.kind === 'installment' ? payments.get(id) : entries.get(id);
      valid(row && row.archived === Number(e.status === 'cancelled') && !links.has(id));
      links.add(id);
      valid(r.kind==='installment'?!entries.has(id):!payments.has(id));
      valid(
        r.kind === 'installment'
          ? e.payment_id === id &&
              e.entry_id === null &&
              payments.get(id)?.obligation_id === r.obligation_id
          : e.entry_id === id && e.payment_id === null,
      );
    } else
      valid(
        ['pending', 'review', 'skipped'].includes(e.status) &&
          e.entry_id === null &&
          e.payment_id === null &&
          e.recording === null,
      );
  }
  for (const row of [...b.entries, ...b.payments])
    if (row.id.startsWith('jadwal:')) valid(links.has(row.id));
  for(const r of b.schedule_rules)valid(r.cursor===indexFrom(r,r.effective)+(materialized.get(r.id)??0));
  const sums=overview(b);
  safeMoney(BigInt(sums.balance)-(allocated.get('[]')??0n));
  for(const [id,balance] of sums.balances)
    safeMoney(BigInt(balance)-(allocated.get(JSON.stringify([null,id]))??0n));
  return b;
}
