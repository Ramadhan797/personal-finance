import type { Book } from '../types/finance.ts';
import type { Schedule, ScheduleRule, Occurrence, Terms } from '../types/recurring.ts';
import { addDays, dueAt, indexFrom, latest, occurrenceId } from './recurrence.ts';
export const kindLabels = { income: 'Pemasukan', expense: 'Pengeluaran', installment: 'Cicilan' };
export const intervalLabels = { day: 'hari', week: 'minggu', month: 'bulan', year: 'tahun' };
export const labels = {
  active: 'Aktif',
  paused: 'Dijeda',
  archived: 'Diarsipkan',
  completed: 'Selesai',
  scheduled: 'Terjadwal',
  pending: 'Menunggu konfirmasi',
  recorded: 'Tercatat',
  skipped: 'Dilewati',
  cancelled: 'Dibatalkan',
  review: 'Perlu ditinjau',
  overdue: 'Terlambat',
};
export const totalAmount = (r: Terms) => r.amount + r.interest + r.fee;
export const intervalText = (r: Terms) =>
  'Setiap ' + (r.step === 1 ? '' : r.step + ' ') + intervalLabels[r.frequency];
export function estimated(r: Terms, monthly: boolean) {
  const factor = { day: [365, 1], week: [52, 1], month: [12, 1], year: [1, 1] }[r.frequency];
  const numerator = BigInt(r.amount) * BigInt(factor[0]),
    denominator = BigInt(r.step * factor[1] * (monthly ? 12 : 1));
  return (2n * numerator + denominator) / (2n * denominator);
}
export function scheduleStatus(book: Book, s: Schedule) {
  if (s.status !== 'active') return labels[s.status];
  const r = latest(book, s.id)!;
  return dueAt(r, r.cursor) ||
    book.occurrences.some(
      (e) => e.schedule_id === s.id && (e.status === 'pending' || e.status === 'review'),
    )
    ? labels.active
    : labels.completed;
}
export interface ScheduleItem {
  id: string;
  due: string;
  rule: ScheduleRule;
  event?: Occurrence;
}
export function monthItems(book: Book, from: string, to: string) {
  const items = new Map<string, ScheduleItem>(),
    rules = new Map(book.schedule_rules.map((r) => [r.id, r]));
  for (const r of rules.values()) {
    for (let i = indexFrom(r, from > r.effective ? from : r.effective); ; i++) {
      const due = dueAt(r, i);
      if (!due || due > to) break;
      const id = occurrenceId(r.schedule_id, due);
      items.set(id, { id, due, rule: r });
    }
  }
  for (const event of book.occurrences)
    if (event.due >= from && event.due <= to)
      items.set(event.id, { id: event.id, due: event.due, event, rule: rules.get(event.rule_id)! });
  return [...items.values()].sort((a, b) => a.due.localeCompare(b.due) || a.id.localeCompare(b.id));
}
export function upcoming(book: Book, today: string, all = false) {
  const rules = new Map(book.schedule_rules.map((r) => [r.id, r]));
  const items: ScheduleItem[] = book.occurrences
    .filter((e) => e.status === 'pending' || e.status === 'review')
    .map((event) => ({ id: event.id, due: event.due, rule: rules.get(event.rule_id)!, event }));
  for (const r of rules.values()) {
    const due = dueAt(r, r.cursor);
    if (due && (all || due <= addDays(today, r.lead)))
      items.push({ id: occurrenceId(r.schedule_id, due), due, rule: r });
  }
  return items.sort((a, b) => a.due.localeCompare(b.due) || a.id.localeCompare(b.id));
}
export function itemStatus(item: ScheduleItem, today: string) {
  const status = item.event?.status;
  if (status && status !== 'pending') return labels[status];
  return item.due < today ? labels.overdue : item.due === today ? labels.pending : labels.scheduled;
}
