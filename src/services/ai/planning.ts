import type { Book } from '../../types/finance.ts';
import type { ScheduleItem } from '../../domain/scheduleView.ts';
import { monthItems } from '../../domain/scheduleView.ts';
import { addDays, dueAt, midnight } from '../../domain/recurrence.ts';
import { DAY, analyze, periodRange } from '../../domain/analytics.ts';
import { currentPeriod, performance } from '../../domain/budgets.ts';
import { outstanding } from '../../domain/obligations.ts';
import { funds, goalStats } from '../../domain/savings.ts';
import { safeMoney, ensure, validDay } from '../../domain/planValidation.ts';
import type { overview } from '../../domain/summary.ts';
import { dateKey } from '../../utils/jakarta.ts';
import { formatRupiah as rp } from '../../utils/rupiah.ts';

export const planNames = {
  daily: 'Batas belanja harian',
  cash: 'Proyeksi arus kas',
  purchase: 'Kemampuan membeli',
  bills: 'Kesiapan membayar tagihan',
  savings: 'Target tabungan',
  debt: 'Pelunasan utang',
  emergency: 'Dana darurat',
};

export type Scenario =
  | { kind: 'daily' | 'cash' | 'bills'; days: number }
  | { kind: 'purchase'; days: number; price: number }
  | { kind: 'savings'; goalId: string; until: string }
  | { kind: 'debt'; debtId: string; monthly: number }
  | { kind: 'emergency'; months: number; monthlyCost: number | null };

type Snapshot = Readonly<Book>;
type Summary = ReturnType<typeof overview>;
type Row = { label: string; value: string };
export type Plan = { horizon: string; assumptions: string; rows: Row[] };
const money = (label: string, value: number): Row => ({ label, value: rp(value) });
const positive = (value: number) => Number.isSafeInteger(value) && value > 0;
const difference = (a: number, b: number) => safeMoney(BigInt(a) - BigInt(b));
const divideUp = (a: number, b: number) => safeMoney((BigInt(a) + BigInt(b) - 1n) / BigInt(b));

// Kejadian tersimpan dan tanggal yang belum diproses memakai identitas yang sama.
function commitments(book: Snapshot, today: string, end: string) {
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
  const bills: { due: string; ordinary: number }[] = [];
  function spend(due: string, amount: bigint, ordinary: number) {
    outgoing += amount;
    if (due < today) overdue += amount;
    if (ordinary) bills.push({ due, ordinary });
  }
  // Sisihkan cicilan hingga jatuh tempo sebelum menghitung sisa pokok akhir.
  for (const { due, rule: r } of [...pending.values()].sort((a, b) => a.due.localeCompare(b.due))) {
    if (r.kind === 'income') incoming += BigInt(r.amount);
    else if (r.kind === 'expense') spend(due, BigInt(r.amount), r.amount);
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
      if (o.kind === 'debt') spend(due, amount, charges);
      else incoming += amount;
    }
  }
  for (const o of obligations.values()) {
    if (o.kind === 'debt' && o.due && o.due <= end) spend(o.due, BigInt(left.get(o.id)!), 0);
  }
  return {
    incoming: safeMoney(incoming),
    outgoing: safeMoney(outgoing),
    overdue: safeMoney(overdue),
    bills,
  };
}

export function calculatePlan(book: Snapshot, summary: Summary, s: Scenario, now: number): Plan {
  const today = dateKey(now);
  ensure(book.wallets.length, 'Belum ada dompet untuk menghitung skenario.');
  const position = 'Posisi buku per ' + today + ' WIB';
  const { allocated, free } = funds(book, summary.balance);
  const cashRows = [
    money('Saldo dompet tercatat', summary.balance),
    money('Dana teralokasi', allocated),
    money('Dana bebas saat ini', free),
  ];
  if (s.kind === 'savings') {
    const goal = book.goals.find((g) => g.id === s.goalId && !g.archived);
    ensure(goal, 'Pilih target tabungan aktif untuk simulasi.');
    const stats = goalStats(book, goal, now);
    const end = s.until || goal.due;
    ensure(
      end && validDay(end) && end >= today,
      'Isi tanggal target simulasi hari ini atau sesudahnya.',
    );
    const days = (midnight(end) - midnight(today)) / DAY + 1;
    return {
      horizon: today + ' – ' + end + ' WIB',
      assumptions:
        'Sisa target dibagi rata per hari kalender, termasuk hari ini. Hanya alokasi tercatat yang dianggap sudah ditabung.',
      rows: [
        money(goal.name, goal.target),
        money('Sudah dialokasikan', stats.saved),
        money('Sisa target', stats.remaining),
        money('Setoran simulasi per hari', divideUp(stats.remaining, days)),
      ],
    };
  }
  if (s.kind === 'debt') {
    const debt = book.obligations.find(
      (o) => o.id === s.debtId && o.kind === 'debt' && !o.archived,
    );
    ensure(
      debt && positive(s.monthly),
      'Pilih utang aktif dan isi pembayaran pokok bulanan positif.',
    );
    const principal = outstanding(book, debt);
    const months = divideUp(principal, s.monthly);
    return {
      horizon: position + ' · ' + months + ' bulan simulasi',
      assumptions:
        'Satu pembayaran pokok per bulan sesuai input. Bunga, biaya dan jadwal cicilan lain dikecualikan dari simulasi pokok ini.',
      rows: [
        money(debt.title + ' · sisa pokok', principal),
        money('Pokok pembayaran pertama', Math.min(principal, s.monthly)),
        {
          label: 'Jatuh tempo',
          value: debt.due
            ? debt.due + (principal && debt.due < today ? ' · Terlambat' : '')
            : 'Belum ditentukan',
        },
        { label: 'Jumlah pembayaran', value: String(months) },
      ],
    };
  }
  ensure(
    !summary.entries.some((e) => dateKey(e.occurredAt) > today),
    'Saldo buku mencakup transaksi bertanggal mendatang. Tinjau tanggalnya sebelum memakai simulasi saldo.',
  );
  if (s.kind === 'emergency') {
    ensure(positive(s.months) && s.months <= 60, 'Isi lama perlindungan antara 1 dan 60 bulan.');
    const last = periodRange('last', now)!;
    const monthly = s.monthlyCost ?? analyze(summary.entries, last).expense;
    ensure(
      positive(monthly),
      'Isi biaya hidup bulanan. Belum ada dasar pengeluaran bulanan positif.',
    );
    const target = safeMoney(BigInt(monthly) * BigInt(s.months));
    return {
      horizon: position + ' · perlindungan ' + s.months + ' bulan',
      assumptions:
        (s.monthlyCost === null
          ? 'Dasar biaya dari pengeluaran tercatat ' +
            dateKey(last.start) +
            ' – ' +
            dateKey(last.end - 1) +
            ' WIB.'
          : 'Dasar biaya dari input Anda.') +
        ' Dana bebas dibandingkan dengan target sebelum tagihan mendatang.',
      rows: [
        money('Biaya per bulan', monthly),
        money('Target dana darurat', target),
        money('Dana bebas saat ini', free),
        money('Tambahan dana yang diperlukan', Math.max(0, difference(target, free))),
      ],
    };
  }
  ensure(positive(s.days) && s.days <= 92, 'Isi horizon antara 1 dan 92 hari.');
  const end = addDays(today, s.days - 1);
  const c = commitments(book, today, end);
  const afterBills = difference(free, c.outgoing);
  const horizon = today + ' – ' + end + ' WIB';
  const rows = [...cashRows, money('Perkiraan pembayaran', c.outgoing)];
  if (c.overdue) rows.push(money('Termasuk yang sudah jatuh tempo', c.overdue));
  const basis =
    'Semua dompet digabung. Pembayaran mencakup jadwal terbuka dan sisa pokok saat jatuh tempo. ';
  if (s.kind === 'cash') {
    rows.push(
      money('Perkiraan penerimaan terjadwal', c.incoming),
      money('Arus kas proyeksi', difference(c.incoming, c.outgoing)),
      money(
        'Proyeksi saldo akhir',
        safeMoney(BigInt(summary.balance) + BigInt(c.incoming) - BigInt(c.outgoing)),
      ),
    );
    return {
      horizon,
      rows,
      assumptions:
        basis +
        'Penerimaan hanya dari jadwal. Waktu pembayaran dan penerimaan aktual dapat berbeda.',
    };
  }
  rows.push(money('Dana bebas setelah tagihan', afterBills));
  let assumptions = basis + 'Pemasukan mendatang belum digunakan.';
  if (s.kind === 'purchase') {
    ensure(positive(s.price), 'Isi harga pembelian dalam rupiah bulat positif.');
    const after = difference(afterBills, s.price);
    rows.push(
      money('Harga pembelian', s.price),
      money(after < 0 ? 'Kekurangan dana' : 'Sisa setelah pembelian', Math.abs(after)),
    );
  } else if (s.kind === 'daily') {
    let limit = safeMoney(BigInt(Math.max(0, afterBills)) / BigInt(s.days));
    for (const b of book.budgets) {
      const p = !b.archived && currentPeriod(book, b.id, now);
      if (!p || p.rule.category_id || p.rule.wallet_id) continue;
      const budget = performance(book, p, now);
      const ordinary = c.bills.reduce(
        (sum, bill) =>
          midnight(bill.due < today ? today : bill.due) < p.end ? sum + BigInt(bill.ordinary) : sum,
        0n,
      );
      const room = difference(budget.remaining, safeMoney(ordinary));
      limit = Math.min(limit, safeMoney(BigInt(Math.max(0, room)) / BigInt(budget.days)));
    }
    rows.push(money('Batas simulasi per hari', limit));
    assumptions +=
      ' Dana sisa dibagi per hari. Anggaran umum aktif membatasi hasil menurut sisa hari periodenya, setelah pengeluaran terjadwal dalam horizon.';
  } else {
    rows.push(money('Kekurangan untuk tagihan', Math.max(0, -afterBills)));
  }
  return { horizon, assumptions, rows };
}

export async function requestPlan(
  book: Snapshot,
  summary: Summary,
  scenario: Scenario,
  now: number,
  session: AbortSignal,
  request: AbortSignal,
) {
  const check = () => ensure(!session.aborted && !request.aborted, 'Simulasi dibatalkan.');
  check();
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
  check();
  const result = calculatePlan(book, summary, scenario, now);
  check();
  return result;
}
