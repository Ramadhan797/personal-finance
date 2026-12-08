export const intervals = [0, 1, 5, 15] as const;
export function minutes(raw: string | null) {
  const value = intervals.find((n) => String(n) === raw);
  return value ?? 0;
}
export function expired(start: number, end: number, elapsed: number, delay: number) {
  return end < start || Math.max(end - start, elapsed) >= delay * 60000;
}
