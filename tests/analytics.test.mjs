import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, periodRange, trendPage, DAY } from '../src/domain/analytics.ts';
import { overview } from '../src/domain/summary.ts';
const now = Date.parse('2024-03-03T12:00:00+07:00');
const month = periodRange('month', now);
const book = {
  obligations: [],
  payments: [],
  wallets: [
    { id: 'a', name: 'Bank', opening: 1000000 },
    { id: 'b', name: 'Tunai', opening: 0 },
  ],
  categories: ['Gaji', 'Makanan', 'Bensin', 'Nongkrong', 'Kopi'].map((id) => ({
    id,
    name: id,
    archived: id === 'Bensin' ? 1 : 0,
    parent_id: id === 'Kopi' ? 'Makanan' : null,
  })),
  entries: [],
};
function row(id, kind, amount, category_id = null) {
  return {
    id,
    kind,
    amount,
    category_id,
    wallet_id: 'a',
    target_id: kind === 'transfer' ? 'b' : null,
    title: id,
    occurred_at: now,
    archived: 0,
  };
}
const entries = [
  row('1', 'income', 350000, 'Gaji'),
  row('2', 'expense', 25000, 'Makanan'),
  row('3', 'expense', 50000, 'Bensin'),
  row('4', 'expense', 25000, 'Nongkrong'),
  row('5', 'transfer', 100000),
];
test('Skenario rupiah, saldo lintas dompet dan peringkat', () => {
  const all = overview({ ...book, entries });
  assert.equal(all.balance, 1250000);
  const s = analyze(all.entries, month);
  assert.deepEqual(
    [s.income, s.expense, s.net, s.count, s.daily],
    [350000, 100000, 250000, 4, 33333],
  );
  assert.deepEqual(
    s.categories.map((x) => [x.name, (x.amount / s.expense) * 100]),
    [
      ['Bensin', 50],
      ['Makanan', 25],
      ['Nongkrong', 25],
    ],
  );
  assert.equal(s.wallets[0].amount, 100000);
  assert.equal(s.savingsRate, (250000 / 350000) * 100);
});
test('Edit, hapus, arsip, filter kategori persis dan dompet', () => {
  const all = overview({
    ...book,
    entries: [
      ...entries.map((x) => ({
        ...x,
        archived: x.id === '4' ? 1 : 0,
        amount: x.id === '3' ? 60000 : x.amount,
      })),
      row('6', 'increase', 9000),
      row('7', 'expense', 5000, 'Kopi'),
    ],
  });
  const s = analyze(all.entries, month);
  assert.equal(s.expense, 90000);
  assert.equal(s.count, 4);
  assert.equal(analyze(all.entries, month, 'a', 'Makanan').expense, 25000);
  assert.equal(analyze(all.entries, month, 'a', 'Kopi').expense, 5000);
  assert.equal(analyze(all.entries, month, 'b').count, 0);
  assert.equal(analyze(all.entries, month, '', 'Bensin').savingsRate, null);
});
test('Batas WIB, Senin, lintas tahun, Februari kabisat, rentang terbalik', () => {
  const t = Date.parse('2023-12-31T17:00:00Z');
  for (const k of ['today', 'week', 'month', 'year'])
    assert.deepEqual(periodRange(k, t), { start: t, end: t + DAY });
  assert.equal((periodRange('last', now).end - periodRange('last', now).start) / DAY, 29);
  assert.equal(periodRange('custom', now, '2024-02-31', '2024-03-01'), null);
  assert.equal(periodRange('custom', now, '2024-03-02', '2024-03-01'), null);
  const all = overview({
    ...book,
    entries: [month.start - 1, month.start, month.end - 1, month.end].map((t, i) => ({
      ...entries[1],
      id: String(i),
      occurred_at: t,
    })),
  });
  for (const unit of ['day', 'week', 'month']) {
    const s = analyze(all.entries, month, '', '', unit);
    assert.equal(s.count, 2);
    assert.equal(
      trendPage(month, unit, s.trend).reduce((n, b) => n + b.amount, 0),
      50000,
    );
  }
});
test('Perbandingan bulan setara, data kosong, pembulatan nominal besar', () => {
  const all = overview({
    ...book,
    entries: [entries[1], { ...entries[2], occurred_at: Date.parse('2024-02-03T12:00:00+07:00') }],
  });
  const s = analyze(all.entries, month);
  assert.equal(s.comparison.current.expense, 25000);
  assert.equal(s.comparison.previous.expense, 50000);
  assert.equal(analyze([], month).savingsRate, null);
  assert.equal(
    analyze([{ ...all.entries[0], amount: Number.MAX_SAFE_INTEGER }], month).daily,
    3002399751580330,
  );
  assert.throws(() => analyze([{ ...all.entries[0], amount: 2 ** 53 }], month), RangeError);
});

test('bin harian WIB sebelum epoch dan pada pergantian tahun', () => {
  const range = periodRange('custom', now, '1969-12-31', '1970-01-01');
  const boundary = Date.parse('1969-12-31T17:00:00Z');
  const times = [boundary - 1, boundary, boundary + 1];
  const selected = overview({
    ...book,
    entries: times.map((occurred_at, i) => ({ ...entries[1], id: String(i), occurred_at })),
  }).entries;
  assert.deepEqual(
    [...analyze(selected, range).trend].sort(([a], [b]) => a - b),
    [
      [boundary - DAY, 25000],
      [boundary, 50000],
    ],
  );
});
