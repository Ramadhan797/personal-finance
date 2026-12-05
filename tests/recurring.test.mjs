import { calendar } from '../src/domain/financialCalendar.ts';
import { estimated, upcoming } from '../src/domain/scheduleView.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { freshBook } from '../src/domain/catalog.ts';
import { applyCommand } from '../src/domain/commands.ts';
import { overview } from '../src/domain/summary.ts';
import { currentPeriod, performance } from '../src/domain/budgets.ts';
import {
  midnight,
  occurrenceDate,
  dueAt,
  indexFrom,
  hasDue,
  batchSize,
  latest,
} from '../src/domain/recurrence.ts';
import { database } from './sqlite-adapter.mjs';
import { migrate } from '../src/database/migrate.ts';
import { readBook, commitBook } from '../src/repositories/sqlBook.ts';
import { v1 } from '../src/database/migrations/v1.ts';
import { v2 } from '../src/database/migrations/v2.ts';
import { v3 } from '../src/database/migrations/v3.ts';
import { v4 } from '../src/database/migrations/v4.ts';
const wallet = {
  id: 'w',
  name: 'Dompet contoh',
  type: 'bank',
  opening: 3000000,
  icon: '◆',
  color: '#E3B53C',
};
function terms(book, over = {}) {
  return {
    title: 'Langganan contoh',
    kind: 'expense',
    subscription: 1,
    amount: 54000,
    interest: 0,
    fee: 0,
    wallet_id: 'w',
    category_id: book.categories.find((c) => c.kind === 'expense').id,
    obligation_id: null,
    anchor: '2024-01-31',
    ends: null,
    frequency: 'month',
    step: 1,
    automatic: 1,
    lead: 3,
    notes: '',
    ...over,
  };
}
function ledger() {
  let b = freshBook(),
    day = '2024-01-31';
  const save = (c) => (b = applyCommand(b, c, b.revision, midnight(day)));
  save({ type: 'wallet', edit: false, value: wallet });
  return {
    get b() {
      return b;
    },
    save,
    day: (d) => (day = d),
    run: () => save({ type: 'schedule-run' }),
    add: (id, extra) => save({ type: 'schedule', id, terms: terms(b, extra) }),
  };
}
test('D · tanggal acuan bulanan, kabisat, tahun dan interval khusus', () => {
  const r = { anchor: '2023-01-31', frequency: 'month', step: 1 };
  assert.deepEqual(
    [0, 1, 2, 13, 14].map((i) => occurrenceDate(r, i)),
    ['2023-01-31', '2023-02-28', '2023-03-31', '2024-02-29', '2024-03-31'],
  );
  assert.equal(indexFrom(r, '2024-03-01'), 14);
  assert.equal(occurrenceDate({ ...r, anchor: '2024-02-29', frequency: 'year' }, 4), '2028-02-29');
  assert.equal(occurrenceDate({ ...r, frequency: 'week', step: 3 }, 1), '2023-02-21');
});
test('A B C G J · otomatis, manual, gaji, pembatalan dan jadwal mendatang', () => {
  const l = ledger(),
    cat = terms(l.b).category_id;
  l.save({
    type: 'budget',
    value: {
      id: 'b',
      name: 'Batas',
      amount: 1000000,
      cadence: 'month',
      from: '',
      to: '',
      renew: true,
      warnings: 15,
      category_id: cat,
      wallet_id: null,
    },
  });
  l.add('a', {});
  l.add('b', { amount: 350000, automatic: 0, subscription: 0 });
  l.add('g', {
    kind: 'income',
    subscription: 0,
    amount: 5000000,
    category_id: l.b.categories.find((c) => c.kind === 'income').id,
    anchor: '2024-02-01',
  });
  l.run();
  l.run();
  assert.deepEqual(
    [overview(l.b).balance, overview(l.b).expense, overview(l.b).income],
    [2946000, 54000, 0],
  );
  assert.equal(
    performance(l.b, currentPeriod(l.b, 'b', midnight('2024-01-31')), midnight('2024-01-31')).used,
    54000,
  );
  const e = l.b.occurrences.find((e) => e.schedule_id === 'b');
  const confirm = {
    type: 'occurrence',
    id: e.id,
    expected: e.updated_at,
    action: 'confirm',
    amount: 350000,
    interest: 0,
    fee: 0,
    actual: '2024-01-31',
  };
  l.save(confirm);
  l.save(confirm);
  assert.equal(overview(l.b).expense, 404000);
  l.save({
    type: 'archive',
    table: 'entries',
    archived: true,
    id: l.b.occurrences.find((e) => e.schedule_id === 'a').entry_id,
  });
  l.day('2024-02-01');
  l.run();
  l.day('2024-01-31');
  l.run();
  assert.equal(overview(l.b).expense, 350000);
  assert.equal(overview(l.b).income, 5000000);
  assert.equal(l.b.occurrences.filter((e) => e.status === 'cancelled').length, 1);
});
test('E F · antrean terbatas, mode, jeda, arsip, batas akhir', () => {
  const l = ledger();
  l.add('a', { frequency: 'day', anchor: '2023-12-01', ends: '2024-02-10' });
  l.run();
  assert.equal(l.b.occurrences.length, batchSize);
  assert.equal(overview(l.b).expense, 0);
  assert.ok(hasDue(l.b, '2024-01-31'));
  while (hasDue(l.b, '2024-01-31')) l.run();
  assert.equal(l.b.occurrences.length, 62);
  assert.equal(new Set(l.b.occurrences.map((e) => e.id)).size, 62);
  const status = (status) =>
    l.save({ type: 'schedule-status', id: 'a', status, expected: l.b.schedules[0].updated_at });
  status('paused');
  l.day('2024-02-05');
  l.run();
  assert.equal(l.b.occurrences.length, 62);
  status('active');
  l.day('2024-02-10');
  l.run();
  assert.equal(l.b.occurrences.length, 67);
  assert.equal(dueAt(latest(l.b, 'a'), latest(l.b, 'a').cursor), null);
  status('archived');
  l.day('2024-03-01');
  l.run();
  assert.equal(l.b.occurrences.length, 67);
  const m = ledger();
  m.add('m', { frequency: 'day', automatic: 0 });
  const edit = {
    type: 'schedule',
    id: 'm',
    expected: m.b.schedules[0].updated_at,
    terms: terms(m.b, { frequency: 'day', amount: 1000 }),
  };
  m.save(edit);
  assert.throws(() => m.save(edit));
  m.run();
  assert.equal(overview(m.b).expense, 0);
  m.day('2024-02-01');
  m.run();
  assert.equal(overview(m.b).expense, 1000);
  assert.equal(m.b.occurrences[0].status, 'pending');
});
test('K · v4 terisi, rollback migrasi, tulis atomik, buka ulang', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'jadwal-')),
    file = join(dir, 'uji.db');
  let db = database(file);
  t.mock.method(Date, 'now', () => midnight('2024-01-31'));
  try {
    db.sqlite.exec(v1);
    db.sqlite.exec(v2);
    db.sqlite.exec(v3);
    db.sqlite.exec(v4);
    db.sqlite.exec(`PRAGMA user_version=4;
 INSERT INTO wallets(id,name,opening) VALUES('w','Contoh',3000000); INSERT INTO categories(id,kind,name) VALUES('c','expense','Uji');
 INSERT INTO entries(id,wallet_id,category_id,kind,title,amount,occurred_at) VALUES('e','w','c','expense','Uji',100,1);
 INSERT INTO budgets VALUES('b','Uji',0,1);INSERT INTO budget_rules VALUES('r','b',0,NULL,'day',1,100,'c','w',0,15);INSERT INTO budget_alerts VALUES('a','b',0,100);
 INSERT INTO goals VALUES('g','Uji',100,NULL,'','◆','#E3B53C','normal','w',1,1,0);INSERT INTO allocations VALUES('x','g','w',100,1);
 INSERT INTO obligations VALUES('o','debt','Uji','Uji',1000,'2023-01-01',NULL,'',0,NULL,1,1,0);
 INSERT INTO payments VALUES('p','o','w','2023-02-01',100,0,0,NULL,1,1,0);
 UPDATE settings SET revision=14,onboarded=1;`);
    const legacy = () =>
      [
        'settings',
        'wallets',
        'entries',
        'categories',
        'budgets',
        'budget_rules',
        'budget_alerts',
        'goals',
        'allocations',
        'obligations',
        'payments',
      ].map((t) => db.sqlite.prepare('SELECT * FROM ' + t).all());
    const before = legacy();
    db.sqlite.exec('CREATE TABLE occurrences(marker TEXT)');
    await assert.rejects(migrate(db.adapter));
    assert.equal(db.sqlite.prepare('PRAGMA user_version').get().user_version, 4);
    assert.deepEqual(legacy(), before);
    db.sqlite.exec('DROP TABLE occurrences');
    await migrate(db.adapter);
    assert.deepEqual(legacy(), before);
    let b = await readBook(db.adapter);
    const save = async (c) => (b = await commitBook(db.adapter, c, b.revision));
    await save({ type: 'schedule', id: 's', terms: terms(b) });
    db.sqlite.exec(
      "CREATE TRIGGER stop BEFORE INSERT ON occurrences BEGIN SELECT RAISE(ABORT,'uji'); END",
    );
    await assert.rejects(save({ type: 'schedule-run' }));
    const rolled = await readBook(db.adapter);
    assert.equal(rolled.schedule_rules[0].cursor, 0);
    assert.equal(rolled.entries.length, 1);
    db.sqlite.exec('DROP TRIGGER stop');
    await save({ type: 'schedule-run' });
    db.sqlite.close();
    db = database(file);
    await migrate(db.adapter);
    b = await readBook(db.adapter);
    await save({ type: 'schedule-run' });
    assert.equal(b.entries.length, 2);
    assert.equal(b.occurrences.length, 1);
  } finally {
    db.sqlite.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('H I · cicilan memakai pembayaran atomik dengan tinjauan sisa pokok', () => {
  const l = ledger(),
    cat = terms(l.b).category_id;
  l.save({
    type: 'budget',
    value: {
      id: 'b',
      name: 'Bunga',
      amount: 100000,
      cadence: 'month',
      renew: true,
      from: '',
      to: '',
      warnings: 15,
      wallet_id: null,
      category_id: cat,
    },
  });
  const o = {
    id: 'd',
    kind: 'debt',
    title: 'Utang contoh',
    party: 'Contoh',
    principal: 1000000,
    opened: '2024-01-01',
    due: '2024-01-31',
    installment: 300000,
    notes: '',
    wallet_id: null,
  };
  l.save({ type: 'obligation', value: o, confirmWallet: false });
  l.add('p', {
    kind: 'installment',
    subscription: 0,
    obligation_id: 'd',
    amount: 300000,
    interest: 25000,
    frequency: 'day',
  });
  assert.equal(calendar(l.b, '2024-01-31').obligations.length, 0);
  l.run();
  l.run();
  let s = overview(l.b);
  assert.deepEqual(
    [s.balance, s.debts, s.expense, l.b.payments.length],
    [2675000, 700000, 25000, 1],
  );
  assert.equal(
    performance(l.b, currentPeriod(l.b, 'b', midnight('2024-01-31')), midnight('2024-01-31')).used,
    25000,
  );
  l.add('over', { kind: 'installment', subscription: 0, obligation_id: 'd', amount: 900000 });
  l.run();
  const e = l.b.occurrences.find((e) => e.schedule_id === 'over');
  assert.equal(e.status, 'review');
  assert.equal(overview(l.b).debts, 700000);
  assert.equal(l.b.payments.length, 1);
  l.save({
    type: 'occurrence',
    action: 'confirm',
    expected: e.updated_at,
    id: e.id,
    amount: 700000,
    interest: 0,
    fee: 0,
    actual: e.due,
  });
  l.day('2024-02-01');
  l.run();
  assert.equal(l.b.occurrences.at(-1).status, 'review');
  assert.equal(l.b.payments.length, 2);
  const p = l.b.payments[0];
  l.save({ type: 'payment-void', id: p.id, expectedUpdatedAt: p.updated_at });
  assert.equal(l.b.occurrences.find((e) => e.payment_id === p.id).status, 'cancelled');
  l.run();
  assert.equal(overview(l.b).debts, 300000);
  assert.equal(overview(l.b).expense, 0);
});
test('J K · kalender, estimasi, piutang, arsip, validasi dan batas aman', () => {
  const l = ledger();
  const before = overview(l.b);
  l.add('masa', { anchor: '2024-02-29', automatic: 0 });
  l.run();
  assert.equal(calendar(l.b, '2024-02-01').items[0].due, '2024-02-29');
  assert.equal(overview(l.b).expense, before.expense);
  assert.deepEqual(upcoming(l.b, '2024-02-25'), []);
  assert.equal(upcoming(l.b, '2024-02-26').length, 1);
  assert.equal(estimated(terms(l.b, { frequency: 'week', step: 2 }), true), 117000n);
  for (const v of [
    { anchor: '2024-02-30' },
    { step: 0 },
    { step: 1.5 },
    { step: 1000 },
    { frequency: 'minute' },
    { automatic: 2 },
    { lead: -1 },
    { amount: 2 ** 53 },
    { ends: '2024-01-01' },
  ])
    assert.throws(() => l.add('bad', v));
  l.add('overflow', {
    amount: Number.MAX_SAFE_INTEGER,
    kind: 'income',
    subscription: 0,
    category_id: l.b.categories.find((c) => c.kind === 'income').id,
  });
  l.run();
  assert.equal(l.b.occurrences.at(-1).status, 'review');
  assert.equal(l.b.entries.length, 0);
  const o = {
    id: 'p',
    kind: 'receivable',
    title: 'Piutang',
    party: 'Contoh',
    principal: 500000,
    opened: '2024-01-01',
    due: '2024-02-15',
    installment: 0,
    notes: '',
    wallet_id: null,
  };
  l.save({ type: 'obligation', value: o, confirmWallet: false });
  l.add('r', {
    kind: 'installment',
    subscription: 0,
    category_id: null,
    obligation_id: 'p',
    amount: 100000,
    frequency: 'day',
  });
  l.run();
  assert.equal(overview(l.b).income, 0);
  assert.equal(overview(l.b).balance, 3100000);
  assert.equal(overview(l.b).receivables, 400000);
  l.save({
    type: 'obligation-status',
    id: 'p',
    archived: true,
    expectedUpdatedAt: l.b.obligations[0].updated_at,
  });
  l.day('2024-02-01');
  l.run();
  assert.equal(l.b.occurrences.at(-1).status, 'review');
  assert.equal(l.b.payments.length, 1);
  for (const table of ['categories', 'wallets']) {
    const m = ledger();
    m.add('x', {});
    m.save({
      type: 'archive',
      table,
      id: table === 'wallets' ? 'w' : terms(m.b).category_id,
      archived: true,
    });
    m.run();
    assert.equal(m.b.occurrences[0].status, 'review');
    assert.equal(m.b.entries.length, 0);
  }
});

test('kejadian dilewati hanya dicatat setelah pemulihan manual; revisi lama tetap terbaca', () => {
  const l = ledger();
  l.add('s', { automatic: 0 });
  l.run();
  const e = l.b.occurrences[0],
    args = {
      type: 'occurrence',
      id: e.id,
      expected: e.updated_at,
      actual: '2024-01-31',
      amount: 55000,
      interest: 0,
      fee: 0,
    };
  l.save({ ...args, action: 'skip' });
  l.run();
  assert.equal(overview(l.b).expense, 0);
  assert.throws(() => l.save({ ...args, action: 'confirm' }));
  l.save({ ...args, action: 'confirm', expected: l.b.occurrences[0].updated_at });
  l.save({
    type: 'schedule',
    id: 's',
    terms: terms(l.b, { amount: 99000 }),
    expected: l.b.schedules[0].updated_at,
  });
  assert.equal(calendar(l.b, '2024-01-01').items[0].rule.amount, 54000);
  assert.equal(overview(l.b).expense, 55000);
  l.day('2024-02-29');
  l.run();
  assert.equal(overview(l.b).expense, 154000);
});
