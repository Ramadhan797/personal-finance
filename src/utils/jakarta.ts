const offset = 7 * 3600000;
// Buku memakai WIB (UTC+7). Pembulatan ke bawah juga berlaku sebelum epoch Unix.
export function startOfJakartaDay(ms: number) {
  const day = 86400000;
  return Math.floor((ms + offset) / day) * day - offset;
}
export function jakartaInput(ms: number) {
  return new Date(ms + offset).toISOString().slice(0, 16).replace('T', ' ');
}
export function parseJakarta(value: string) {
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(value)) return null;
  const epoch = Date.parse(value.replace(' ', 'T') + ':00+07:00');
  return Number.isFinite(epoch) && jakartaInput(epoch) === value ? epoch : null;
}

export const dateKey = (ms: number) => jakartaInput(ms).slice(0, 10);
