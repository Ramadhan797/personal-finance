import type { Book } from '../types/finance.ts';
import { outstanding } from './obligations.ts';
import { monthItems } from './scheduleView.ts';
import { addDays } from './recurrence.ts';
export function monthStart(day: string, offset = 0) {
  const date = new Date(day.slice(0, 7) + '-01T00:00:00Z');
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 10);
}
export function calendar(book: Book, month: string) {
  const start = monthStart(month),
    end = addDays(monthStart(start, 1), -1),
    items = monthItems(book, start, end);
  const covered = new Set(
    items
      .filter((i) => i.rule.obligation_id)
      .map((i) => JSON.stringify([i.rule.obligation_id, i.due])),
  );
  const obligations = book.obligations.filter(
    (o) =>
      !o.archived &&
      o.due &&
      o.due >= start &&
      o.due <= end &&
      outstanding(book, o) > 0 &&
      !covered.has(JSON.stringify([o.id, o.due])),
  );
  return { start, end, items, obligations };
}
