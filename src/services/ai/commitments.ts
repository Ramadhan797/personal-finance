import type { Book } from '../../types/finance.ts';
import { monthItems, type ScheduleItem } from '../../domain/scheduleView.ts';
import { dueAt } from '../../domain/recurrence.ts';
import { ensure, safeMoney } from '../../domain/planValidation.ts';
import { outstanding } from '../../domain/obligations.ts';

interface ProjectedBill {
  due: string;
  title: string;
  amount: number;
  ordinary: number;
  wallet: string | null;
  category: string | null;
}

// Kejadian tersimpan dan tanggal yang belum diproses memakai identitas yang sama.
export function commitments(book: Readonly<Book>, today: string, end: string) {
  const active = new Set(book.schedules.filter((s) => s.status === 'active').map((s) => s.id));
  const rules = new Map(book.schedule_rules.map((r) => [r.id, r]));
  const pending = new Map<string, ScheduleItem>();
  for (const r of rules.values()) {
    const next = dueAt(r, r.cursor);
    ensure(
      !next || next >= today,
      'Ada jadwal lampau yang belum diproses. Tinjau antrean jadwal dahulu.',
    );
  }
  for (const item of monthItems(book, today, end)) {
    if (!item.event && active.has(item.rule.schedule_id)) pending.set(item.id, item);
  }
  for (const event of book.occurrences) {
    if (event.due <= end && (event.status === 'pending' || event.status === 'review')) {
      ensure(
        event.status !== 'review',
        'Ada pembayaran terjadwal yang perlu ditinjau sebelum simulasi.',
      );
      pending.set(event.id, { ...event, rule: rules.get(event.rule_id)! });
    }
  }

  const obligations = new Map(book.obligations.map((o) => [o.id, o]));
  const left = new Map(book.obligations.map((o) => [o.id, outstanding(book, o)]));
  let incoming = 0n,
    outgoing = 0n,
    overdue = 0n;
  const bills: ProjectedBill[] = [];
  function spend(bill: ProjectedBill) {
    const { due, amount } = bill;
    outgoing += BigInt(amount);
    if (due < today) overdue += BigInt(amount);
    if (amount) bills.push(bill);
  }
  // Sisihkan cicilan hingga jatuh tempo sebelum menghitung sisa pokok akhir.
  for (const { due, rule: r } of [...pending.values()].sort((a, b) => a.due.localeCompare(b.due))) {
    if (r.kind === 'income') incoming += BigInt(r.amount);
    else if (r.kind === 'expense')
      spend({
        due,
        title: r.title,
        amount: r.amount,
        ordinary: r.amount,
        wallet: r.wallet_id,
        category: r.category_id,
      });
    else {
      const o = obligations.get(r.obligation_id!);
      ensure(o && !o.archived, 'Tinjau cicilan untuk kewajiban yang sudah diarsipkan.');
      const remaining = left.get(o.id)!;
      if (!remaining || (o.kind === 'debt' && o.due && due > o.due)) continue;
      ensure(
        r.amount <= remaining,
        'Pokok cicilan terjadwal melebihi sisa pokok. Tinjau jadwal dahulu.',
      );
      left.set(o.id, remaining - r.amount);
      const charges = safeMoney(BigInt(r.interest) + BigInt(r.fee));
      const amount = BigInt(r.amount) + BigInt(charges);
      if (o.kind === 'debt')
        spend({
          due,
          title: r.title,
          amount: safeMoney(amount),
          ordinary: charges,
          wallet: r.wallet_id,
          category: r.category_id,
        });
      else incoming += amount;
    }
  }
  for (const o of obligations.values()) {
    if (o.kind === 'debt' && o.due && o.due <= end)
      spend({
        due: o.due,
        title: o.title + ' (sisa pokok)',
        amount: left.get(o.id)!,
        ordinary: 0,
        wallet: o.wallet_id,
        category: null,
      });
  }
  return {
    incoming: safeMoney(incoming),
    outgoing: safeMoney(outgoing),
    overdue: safeMoney(overdue),
    bills,
  };
}
