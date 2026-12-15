import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { homeMonths } from '../src/hooks/homeMonths.ts';

const entry = (at, kind, amount) => ({ occurredAt: Date.parse(at), kind, amount, wallet: 'a' });

test('Beranda mencakup enam bulan WIB, hanya arus kas, dan berhenti setelah hari ini', () => {
  const months = homeMonths([
    entry('2026-11-30T16:59:59Z', 'expense', 500),
    entry('2026-11-30T17:00:00Z', 'income', 750),
    entry('2026-12-01T23:00:00Z', 'expense', 1_200),
    entry('2026-12-02T03:00:00Z', 'transfer', 10_000),
    entry('2026-12-02T06:00:00Z', 'increase', 10_000),
    entry('2026-12-02T17:00:00Z', 'income', 100_000),
  ], Date.parse('2026-12-01T18:00:00Z'));
  assert.equal(months.length, 6);
  assert.equal(months[0].period, 'Juli 2026');
  assert.deepEqual(months.map(({ income, expense }) => [income, expense]), [
    [0, 0], [0, 0], [0, 0], [0, 0], [0, 500], [750, 1_200],
  ]);
  assert.equal(months[5].count, 2);
});

test('Beranda mengurutkan enam bulan WIB ketika tahun berganti', () => {
  const months = homeMonths([], Date.parse('2026-12-31T17:00:00Z'));
  assert.equal(months[0].period, 'Agustus 2026');
  assert.equal(months[5].period, 'Januari 2027');
  assert.ok(months.every(({ count }) => count === 0));
});
