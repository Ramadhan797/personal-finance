import type { PlanRecord } from '../types/planning.ts';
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
