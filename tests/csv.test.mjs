import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeCsv, reportCsv, reports } from '../src/reports/csv.ts';
import { freshBook } from '../src/domain/catalog.ts';
import { periodRange } from '../src/domain/analytics.ts';
test('UTF-8 BOM, Unicode, kutip, baris baru, formula dan rupiah negatif', () => {
  assert.equal(
    encodeCsv([['Kopi ☕,"A"\nB', '  =1+1', '\tcontoh', '＠SUM', -25000]]),
    '\uFEFF"Kopi ☕,""A""\nB","\'  =1+1","\'\tcontoh","\'＠SUM",-25000\r\n',
  );
});
test('rentang WIB, kedua sisi transfer, bunga dan pokok serta saldo saat ekspor', () => {
  const b = freshBook(),
    now = Date.parse('2026-01-01T17:00Z'),
    range = periodRange('today', now);
  b.wallets = ['a', 'b'].map((id) => ({ id, name: id, opening: 1000000, archived: 0 }));
  b.entries = [
    ['transfer', 10000, now],
    ['expense', 25000, now],
    ['income', 50000, now - 1],
  ].map(([kind, amount, occurred_at]) => ({
    id: kind,
    title: kind,
    wallet_id: 'a',
    target_id: kind === 'transfer' ? 'b' : null,
    category_id: kind === 'expense' ? 'c' : null,
    kind,
    amount,
    occurred_at,
    archived: 0,
  }));
  b.obligations = [
    {
      id: 'o',
      title: 'Utang contoh',
      party: 'Contoh',
      kind: 'debt',
      opened: '2026-01-01',
      principal: 300000,
      wallet_id: null,
    },
  ];
  b.payments = [
    {
      id: 'p',
      paid: '2026-01-02',
      obligation_id: 'o',
      principal: 100000,
      interest: 25000,
      fee: 0,
      entry_id: 'expense',
      wallet_id: 'a',
      archived: 0,
    },
  ];
  const tx = (w = '', c = '') => reportCsv(b, 'transactions', now, range, w, c);
  assert.match(tx(), /25000,0,25000/);
  assert.match(tx(), /100000,0,0/);
  assert.doesNotMatch(tx(), /50000/);
  assert.match(tx('b'), /10000,0,0/);
  assert.doesNotMatch(tx('b'), /25000/);
  assert.doesNotMatch(tx('a', 'c'), /Pokok keluar|Transfer/);
  assert.match(reportCsv(b, 'wallets', now, null, 'a'), /915000/);
  assert.match(reportCsv(b, 'debts', now, null), /300000,200000/);
  assert.throws(() => reportCsv(b, 'transactions', now, null));
});
test('tujuh laporan kosong hanya mengekspor kepala kolom Indonesia', () => {
  for (const kind of Object.keys(reports))
    assert.equal(
      reportCsv(freshBook(), kind, Date.now(), periodRange('today', Date.now()))
        .trimEnd()
        .split('\r\n').length,
      1,
    );
});

test('kinerja periode anggaran, tabungan virtual, piutang, dan nominal jadwal', () => {
  const book = freshBook();
  const now = Date.parse('2026-01-02T06:00Z');
  const range = periodRange('today', now);
  book.budgets.push({ id: 'b', name: 'Bensin' });
  book.budget_rules.push({
    budget_id: 'b',
    start: range.start,
    until: null,
    cadence: 'day',
    days: 1,
    amount: 500000,
    category_id: 'cat',
    wallet_id: 'w',
    renew: 1,
    warnings: 15,
  });
  book.entries.push({
    kind: 'expense',
    amount: 450000,
    wallet_id: 'w',
    category_id: 'cat',
    occurred_at: now,
  });
  book.goals.push({ id: 'g', name: 'Liburan', target: 5000000, due: null, wallet_id: 'w' });
  book.allocations.push({ goal_id: 'g', wallet_id: 'w', delta: 1500000 });
  book.obligations.push({
    id: 'o',
    title: 'Pinjaman',
    party: 'Contoh',
    kind: 'receivable',
    principal: 750000,
    wallet_id: 'w',
    opened: '2026-01-01',
  });
  book.payments.push({ obligation_id: 'o', principal: 350000 });
  book.schedules.push({ id: 's', status: 'paused' });
  book.schedule_rules.push({
    schedule_id: 's',
    title: 'Cicilan',
    kind: 'installment',
    step: 1,
    frequency: 'month',
    wallet_id: 'w',
    category_id: 'cat',
    amount: 300000,
    interest: 25000,
    fee: 1000,
  });
  assert.match(reportCsv(book, 'budgets', now, null, 'w', 'cat'), /500000,450000,50000/);
  assert.match(reportCsv(book, 'goals', now, null, 'w'), /5000000,1500000,3500000/);
  assert.match(reportCsv(book, 'receivables', now, null, 'w'), /750000,400000/);
  assert.match(reportCsv(book, 'schedules', now, null, 'w', 'cat'), /300000,25000,1000/);
});
