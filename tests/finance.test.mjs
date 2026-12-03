import assert from 'node:assert/strict';
import test from 'node:test';
import { formatRupiah, parseRupiah } from '../src/utils/rupiah.ts';
import { formatDate } from '../src/localization/id.ts';
import { summarize } from '../src/domain/summary.ts';

test('IDR memakai titik ribuan, tanpa desimal atau spasi', () => {
  assert.deepEqual([0, 25000, 5250000, -1250].map(formatRupiah), [
    'Rp0',
    'Rp25.000',
    'Rp5.250.000',
    '−Rp1.250',
  ]);
  for (const value of [NaN, Infinity, 1.1, 2 ** 53])
    assert.throws(() => formatRupiah(value), RangeError);
});
test('nominal bulat dan kelompok ribuan Indonesia', () => {
  for (const [text, expected] of [
    ['0', 0],
    ['25', 25],
    ['25000', 25000],
    ['25.000', 25000],
    [' Rp 5.250.000 ', 5250000],
    ['9.007.199.254.740.991', Number.MAX_SAFE_INTEGER],
  ]) {
    assert.equal(parseRupiah(text), expected);
  }
});
test('masukan ambigu, negatif, pecahan dan overflow ditolak', () => {
  for (const text of [
    '',
    '1.00',
    '01',
    '00.000',
    '1,000',
    '1.000,00',
    '-1',
    'Rp',
    'Rp1 000',
    '1e5',
    '$25',
    '9007199254740992',
  ])
    assert.equal(parseRupiah(text), null, text);
});
test('format tanggal mengikuti pergantian hari Jakarta', () => {
  assert.match(formatDate(Date.UTC(2026, 0, 1, 16, 59)), /^1 Jan 2026$/);
  assert.match(formatDate(Date.UTC(2026, 0, 1, 17)), /^2 Jan 2026$/);
});
test('saldo dan kategori dihitung dari catatan, termasuk kategori bernama sama', () => {
  const data = [
    ['income', 10000, '1'],
    ['expense', 3000, '2'],
    ['expense', 2000, '2'],
    ['expense', 4000, '3'],
  ].map(([kind, amount, categoryId]) => ({ kind, amount, categoryId, category: 'Umum' }));
  const { balance, income, expense, categories } = summarize(data);
  assert.deepEqual([balance, income, expense], [1000, 10000, 9000]);
  assert.deepEqual(
    categories.map((c) => c.amount),
    [5000, 4000],
  );
  assert.equal(summarize([]).balance, 0);
});
test('total di atas batas integer aman ditolak', () => {
  const max = { kind: 'income', amount: Number.MAX_SAFE_INTEGER };
  assert.throws(() => summarize([max, max]), RangeError);
});
