import type { Book } from '../types/finance.ts';
import type { Terms, ScheduleRule } from '../types/recurring.ts';
import { parseJakarta, dateKey } from '../utils/jakarta.ts';
import { DAY } from './analytics.ts';

export const intervals = { day: 'Hari', week: 'Minggu', month: 'Bulan', year: 'Tahun' };
export const batchSize = 16;
export const midnight = (d: string) => parseJakarta(d + ' 00:00')!;
export const addDays = (d: string, n: number) => dateKey(midnight(d) + n * DAY);
const monthNumber = (d: string) => Number(d.slice(0, 4)) * 12 + Number(d.slice(5, 7)) - 1;
export function occurrenceDate(
  r: Pick<Terms, 'anchor' | 'frequency' | 'step'>,
  index: number,
): string | null {
  const n = index * r.step;
  if (r.frequency === 'day' || r.frequency === 'week') {
    const ms = midnight(r.anchor) + n * (r.frequency === 'week' ? 7 : 1) * DAY;
    return ms <= midnight('9999-12-31') ? dateKey(ms) : null;
  }
  const month = monthNumber(r.anchor) + n * (r.frequency === 'year' ? 12 : 1),
    y = Math.floor(month / 12),
    m = (month % 12) + 1;
  if (y > 9999) return null;
  const end = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return (
    String(y).padStart(4, '0') +
    '-' +
    String(m).padStart(2, '0') +
    '-' +
    String(Math.min(Number(r.anchor.slice(8)), end)).padStart(2, '0')
  );
}
export function indexFrom(r: Terms, day: string) {
  if (day <= r.anchor) return 0;
  const unit =
    r.frequency === 'day' || r.frequency === 'week'
      ? (midnight(day) - midnight(r.anchor)) / DAY / (r.frequency === 'week' ? 7 : 1)
      : (monthNumber(day) - monthNumber(r.anchor)) / (r.frequency === 'year' ? 12 : 1);
  const i = Math.floor(unit / r.step);
  return i + Number(occurrenceDate(r, i)! < day);
}
export function dueAt(r: ScheduleRule, i: number) {
  const day = occurrenceDate(r, i);
  return day && day >= r.effective && (!r.ends || day <= r.ends) && (!r.until || day < r.until)
    ? day
    : null;
}
export function latest(book: Book, id: string) {
  return book.schedule_rules
    .filter((r) => r.schedule_id === id)
    .reduce<ScheduleRule | undefined>((a, r) => (!a || r.issued > a.issued ? r : a), undefined);
}
export const occurrenceId = (id: string, due: string) => JSON.stringify([id, due]);
export function hasDue(book: Book, today: string) {
  return book.schedule_rules.some((r) => {
    const day = dueAt(r, r.cursor);
    return day !== null && day <= today;
  });
}

export function backlogSize(book: Book, today: string) {
  return book.schedule_rules.reduce((count, r) => {
    const next = dueAt(r, r.cursor);
    if (!next || next > today) return count;
    let end = addDays(today, 1);
    if (r.until && r.until < end) end = r.until;
    if (r.ends && r.ends < today && addDays(r.ends, 1) < end) end = addDays(r.ends, 1);
    return count + Math.max(0, indexFrom(r, end) - r.cursor);
  }, 0);
}
