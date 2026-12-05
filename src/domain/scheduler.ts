import type { Book, Command } from '../types/finance.ts';
import type { Terms, RecurringCommand, Occurrence, ScheduleRule } from '../types/recurring.ts';
import { ensure, put, validDay, safeMoney } from './planValidation.ts';
import { availableCategory } from './catalog.ts';
import { outstanding } from './obligations.ts';
import { dateKey } from '../utils/jakarta.ts';
import {
  addDays,
  batchSize,
  dueAt,
  indexFrom,
  intervals,
  latest,
  midnight,
  occurrenceId,
} from './recurrence.ts';

type Post = (book: Book, cmd: Extract<Command, { type: 'transaction' | 'payment' }>) => Book;
const money = (n: number) => Number.isSafeInteger(n) && n >= 0;
function validate(book: Book, r: Terms) {
  ensure(
    r.title.trim() && r.title.trim().length <= 80 && r.notes.length <= 2000,
    'Periksa judul dan catatan jadwal.',
  );
  ensure(
    validDay(r.anchor) &&
      r.anchor >= '0100-01-01' &&
      (!r.ends || (validDay(r.ends) && r.ends >= r.anchor)),
    'Rentang tanggal tidak valid.',
  );
  ensure(
    Object.hasOwn(intervals, r.frequency) &&
      Number.isInteger(r.step) &&
      r.step >= 1 &&
      r.step <= 999,
    'Interval harus 1–999.',
  );
  ensure(
    Number.isInteger(r.lead) &&
      r.lead >= 0 &&
      r.lead <= 365 &&
      [0, 1].includes(r.automatic) &&
      [0, 1].includes(r.subscription),
    'Pengaturan pengingat atau mode tidak valid.',
  );
  ensure(
    [r.amount, r.interest, r.fee].every(money) &&
      safeMoney(BigInt(r.amount) + BigInt(r.interest) + BigInt(r.fee)) > 0,
    'Isi nominal rupiah positif.',
  );
  ensure(
    book.wallets.some((w) => w.id === r.wallet_id && !w.archived),
    'Dompet tidak aktif.',
  );
  let kind = r.kind === 'income' ? 'income' : 'expense';
  if (r.kind === 'installment') {
    const o = book.obligations.find((o) => o.id === r.obligation_id);
    ensure(o && !o.archived && outstanding(book, o) > 0, 'Kewajiban lunas atau diarsipkan.');
    ensure(!r.subscription, 'Cicilan tidak dapat menjadi langganan.');
    kind = o.kind === 'debt' ? 'expense' : 'income';
  } else
    ensure(
      (r.kind === 'income' || r.kind === 'expense') &&
        !r.obligation_id &&
        !r.interest &&
        !r.fee &&
        (!r.subscription || r.kind === 'expense'),
      'Komponen jadwal tidak sesuai jenisnya.',
    );
  if (r.kind !== 'installment' || r.interest || r.fee) {
    const cat = book.categories.find((c) => c.id === r.category_id);
    ensure(
      cat?.kind === kind && availableCategory(cat, book.categories),
      'Pilih kategori aktif yang sesuai.',
    );
  }
}
function define(
  book: Book,
  c: Extract<RecurringCommand, { type: 'schedule' | 'schedule-status' }>,
  now: number,
) {
  const old = book.schedules.find((s) => s.id === c.id),
    today = dateKey(now);
  ensure(c.id && c.expected === old?.updated_at, 'Jadwal berubah. Buka kembali formulir.');
  ensure(
    !old || today >= dateKey(old.updated_at),
    'Periksa jam perangkat sebelum mengubah jadwal.',
  );
  const issued = Math.max(now, (old?.updated_at ?? 0) + 1),
    previous = latest(book, c.id);
  const status = c.type === 'schedule-status' ? c.status : 'active';
  if (c.type === 'schedule-status')
    ensure(
      old && old.status !== status && ['active', 'paused', 'archived'].includes(status),
      'Status jadwal sudah berubah.',
    );
  else {
    ensure(!old || old.status === 'active', 'Aktifkan jadwal sebelum mengedit.');
    validate(book, c.terms);
  }
  const effective = old ? addDays(today, 1) : c.type === 'schedule' ? c.terms.anchor : today;
  if (old)
    book.schedule_rules = book.schedule_rules.map((r) =>
      r.schedule_id === old.id && !r.until ? { ...r, until: effective } : r,
    );
  book.schedules = put(book.schedules, {
    id: c.id,
    status,
    created_at: old?.created_at ?? now,
    updated_at: issued,
  });
  if (status === 'active') {
    const terms = c.type === 'schedule' ? c.terms : previous!;
    book.schedule_rules = [
      ...book.schedule_rules,
      {
        ...terms,
        title: terms.title.trim(),
        id: JSON.stringify([c.id, issued]),
        schedule_id: c.id,
        issued,
        effective,
        until: null,
        cursor: indexFrom(terms, effective),
      },
    ];
  }
}
function record(
  book: Book,
  r: ScheduleRule,
  e: Occurrence,
  actual: string,
  amount: number,
  interest: number,
  fee: number,
  auto: boolean,
  now: number,
  post: Post,
) {
  ensure(
    validDay(actual) && actual <= dateKey(now) && e.due <= dateKey(now),
    'Tanggal pencatatan belum berlaku.',
  );
  validate(book, { ...r, amount, interest, fee });
  const id = 'jadwal:' + e.id;
  const posted =
    r.kind === 'installment'
      ? post(book, {
          type: 'payment',
          value: {
            id,
            obligation_id: r.obligation_id!,
            wallet_id: r.wallet_id,
            paid: actual,
            principal: amount,
            interest,
            fee,
            category_id: r.category_id,
          },
        })
      : post(book, {
          type: 'transaction',
          edit: false,
          value: {
            id,
            kind: r.kind,
            wallet_id: r.wallet_id,
            category_id: r.category_id,
            target_id: null,
            title: r.title,
            amount,
            occurred_at: midnight(actual),
            notes: r.notes,
          },
        });
  book.entries = posted.entries;
  book.payments = posted.payments;
  book.budget_alerts = posted.budget_alerts;
  book.occurrences = put(book.occurrences, {
    ...e,
    status: 'recorded',
    entry_id: r.kind === 'installment' ? null : id,
    payment_id: r.kind === 'installment' ? id : null,
    recording: auto ? 'auto' : 'manual',
    reason: '',
    updated_at: Math.max(now, e.updated_at + 1),
  });
}
function run(book: Book, now: number, post: Post) {
  const today = dateKey(now),
    cutoff = addDays(today, -7),
    known = new Set(book.occurrences.map((e) => e.id));
  // Satu batch global. Cursor hanya mempercepat pencarian; kunci unik tetap melindungi transaksi.
  const rules = book.schedule_rules.slice();
  for (let count = 0; count < batchSize; count++) {
    let pos = -1,
      due = '';
    for (let i = 0; i < rules.length; i++) {
      const d = dueAt(rules[i], rules[i].cursor);
      if (d && d <= today && (!due || d < due || (d === due && rules[i].id < rules[pos].id))) {
        pos = i;
        due = d;
      }
    }
    if (pos < 0) break;
    const r = rules[pos],
      id = occurrenceId(r.schedule_id, due);
    rules[pos] = { ...r, cursor: r.cursor + 1 };
    if (known.has(id)) continue;
    known.add(id);
    const e: Occurrence = {
      id,
      schedule_id: r.schedule_id,
      rule_id: r.id,
      due,
      status: 'pending',
      recording: null,
      reason: '',
      entry_id: null,
      payment_id: null,
      updated_at: now,
    };
    if (r.automatic && !r.until && due >= cutoff) {
      try {
        record(book, r, e, due, r.amount, r.interest, r.fee, true, now, post);
        continue;
      } catch (error) {
        e.status = 'review';
        e.reason = error instanceof Error ? error.message : 'Periksa transaksi.';
      }
    } else if (r.automatic) {
      e.status = 'review';
      e.reason = r.until
        ? 'Konfirmasi jadwal versi sebelumnya.'
        : 'Tunggakan lebih dari tujuh hari. Periksa sebelum mencatat.';
    }
    book.occurrences = [...book.occurrences, e];
  }
  book.schedule_rules = rules;
}
export function changeSchedule(book: Book, c: RecurringCommand, now: number, post: Post) {
  if (c.type === 'schedule' || c.type === 'schedule-status') return define(book, c, now);
  if (c.type === 'schedule-run') return run(book, now, post);
  const e = book.occurrences.find((e) => e.id === c.id);
  ensure(e, 'Kejadian tidak ditemukan.');
  if (
    (e.status === 'recorded' && c.action === 'confirm') ||
    (e.status === 'skipped' && c.action === 'skip')
  )
    return;
  ensure(
    e.updated_at === c.expected && e.status !== 'recorded' && e.status !== 'cancelled',
    'Kejadian telah berubah.',
  );
  if (c.action === 'skip') {
    book.occurrences = put(book.occurrences, {
      ...e,
      status: 'skipped',
      reason: '',
      updated_at: Math.max(now, e.updated_at + 1),
    });
    return;
  }
  record(
    book,
    book.schedule_rules.find((r) => r.id === e.rule_id)!,
    e,
    c.actual,
    c.amount,
    c.interest,
    c.fee,
    false,
    now,
    post,
  );
}
