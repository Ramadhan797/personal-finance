import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { database } from './sqlite-adapter.mjs';
import { migrate } from '../src/database/migrate.ts';
import { v1 } from '../src/database/migrations/v1.ts';
import { v2 } from '../src/database/migrations/v2.ts';
import { v3 } from '../src/database/migrations/v3.ts';
import { readBook, commitBook } from '../src/repositories/sqlBook.ts';
import { funds, goalStats } from '../src/domain/savings.ts';
import { overview } from '../src/domain/summary.ts';
import { analyze } from '../src/domain/analytics.ts';
import { currentPeriod, performance } from '../src/domain/budgets.ts';
import { debtStatus } from '../src/domain/obligations.ts';
const wallet = {
  id: 'bca',
  name: 'BCA',
  type: 'bank',
  opening: 3000000,
  icon: '◆',
  color: '#E3B53C',
};
const goal = {
  id: 'target',
  name: 'Dana darurat',
  target: 5000000,
  due: null,
  icon: '◆',
  color: '#E3B53C',
  priority: 'normal',
  description: '',
  wallet_id: 'bca',
};
test('A–C · alokasi, penarikan, kekurangan dan persistensi SQLite', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'target-')),
    file = join(dir, 'buku.db');
  let db = database(file);
  try {
    await migrate(db.adapter);
    let b = await readBook(db.adapter);
    const save = async (c) => (b = await commitBook(db.adapter, c, b.revision));
    const allocate = (id, delta, g = 'target') =>
      save({ type: 'allocation', value: { id, delta, goal_id: g, wallet_id: 'bca' } });
    await save({ type: 'wallet', value: wallet, edit: false });
    await save({ type: 'goal', value: goal });
    await allocate('a', 1000000);
    await allocate('b', 500000);
    const stats = goalStats(b, b.goals[0], Date.now());
    assert.deepEqual(
      [stats.saved, stats.remaining, stats.percent, stats.monthly],
      [1500000, 3500000, 30, null],
    );
    assert.deepEqual(
      [overview(b).balance, overview(b).income, overview(b).expense],
      [3000000, 0, 0],
    );
    await allocate('r', -200000);
    assert.deepEqual(funds(b, overview(b).balance), {
      allocated: 1300000,
      free: 1700000,
      shortfall: 0,
    });
    await save({ type: 'goal', value: { ...goal, id: 'lain' } });
    await assert.rejects(allocate('c', 1700001, 'lain'));
    await assert.rejects(allocate('a', 1));
    await save({
      type: 'transaction',
      edit: false,
      value: {
        id: 'x',
        kind: 'expense',
        wallet_id: 'bca',
        target_id: null,
        category_id: b.categories.find((c) => c.kind === 'expense').id,
        amount: 2000000,
        title: 'Uji',
        occurred_at: 100,
        notes: '',
      },
    });
    assert.equal(funds(b, overview(b).balance, 'bca').shortfall, 300000);
    await save({
      type: 'goal-status',
      id: 'target',
      archived: true,
      expectedUpdatedAt: b.goals[0].updated_at,
    });
    await assert.rejects(allocate('d', 1));
    await save({ type: 'archive', table: 'wallets', id: 'bca', archived: true });
    await allocate('e', -300000);
    for (const n of [0, 0.5, 2 ** 53, -2000000]) await assert.rejects(allocate('bad', n));
    const before = await readBook(db.adapter);
    db.sqlite.close();
    db = database(file);
    await migrate(db.adapter);
    assert.deepEqual(await readBook(db.adapter), before);
  } finally {
    db.sqlite.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
test('J · rollback v3 terisi dan upgrade v4 menjaga tabel lama', async () => {
  const { adapter, sqlite } = database();
  try {
    sqlite.exec(v1);
    sqlite.exec(v2);
    sqlite.exec(v3);
    sqlite.exec(`PRAGMA user_version=3;
 INSERT INTO wallets(id,name) VALUES('w','Uji'); INSERT INTO categories(id,kind,name) VALUES('c','expense','Uji');
 INSERT INTO entries(id,wallet_id,category_id,kind,title,amount,occurred_at) VALUES('e','w','c','expense','Uji',123,1);
 INSERT INTO budgets VALUES('b','Uji',0,1);
 INSERT INTO budget_rules VALUES('r','b',0,NULL,'month',1,100,'c','w',1,15);
 INSERT INTO budget_alerts VALUES('a','b',0,100); UPDATE settings SET revision=12,onboarded=1;`);
    const legacy = () =>
      [
        'wallets',
        'categories',
        'entries',
        'settings',
        'budgets',
        'budget_rules',
        'budget_alerts',
      ].map((t) => sqlite.prepare('SELECT * FROM ' + t).all());
    const before = legacy();
    sqlite.exec('CREATE TABLE payments(marker TEXT)');
    await assert.rejects(migrate(adapter));
    assert.equal(sqlite.prepare('PRAGMA user_version').get().user_version, 3);
    assert.equal(
      sqlite.prepare("SELECT COUNT(*) n FROM sqlite_master WHERE name='goals'").get().n,
      0,
    );
    assert.deepEqual(legacy(), before);
    sqlite.exec('DROP TABLE payments');
    await migrate(adapter);
    await migrate(adapter);
    assert.deepEqual(legacy(), before);
    assert.equal(sqlite.prepare('PRAGMA user_version').get().user_version, 5);
  } finally {
    sqlite.close();
  }
});

test('D–I · pokok, bunga, biaya, piutang, perubahan dan pembatalan atomik', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'pinjaman-')),
    file = join(dir, 'uji.db');
  let db = database(file);
  const today = '2024-03-15',
    now = Date.parse(today + 'T12:00:00+07:00');
  t.mock.method(Date, 'now', () => now);
  try {
    await migrate(db.adapter);
    let b = await readBook(db.adapter);
    const save = async (c) => (b = await commitBook(db.adapter, c, b.revision));
    const obligation = (id, kind, principal, w = null, confirmWallet = false) => ({
      type: 'obligation',
      confirmWallet,
      value: {
        id,
        kind,
        principal,
        wallet_id: w,
        opened: '2024-03-01',
        due: '2024-03-10',
        title: id,
        party: 'Pihak contoh',
        notes: '',
        installment: 200000,
      },
    });
    const pay = (id, o, principal, interest = 0, fee = 0, category_id = null) => ({
      type: 'payment',
      expectedUpdatedAt: b.payments.find((p) => p.id === id)?.updated_at,
      value: {
        id,
        obligation_id: o,
        principal,
        interest,
        fee,
        category_id,
        paid: today,
        wallet_id: 'bca',
      },
    });
    const observed = () => {
      const s = overview(b);
      return [s.balance, s.debts, s.receivables, s.income, s.expense];
    };
    await save({ type: 'wallet', value: wallet, edit: false });
    const cat = b.categories.find((c) => c.kind === 'expense').id,
      inc = b.categories.find((c) => c.kind === 'income').id;
    await save({
      type: 'budget',
      value: {
        id: 'limit',
        name: 'Beban uji',
        amount: 100000,
        category_id: cat,
        wallet_id: 'bca',
        cadence: 'month',
        from: '',
        to: '',
        renew: true,
        warnings: 15,
      },
    });
    const budgetUsed = () => performance(b, currentPeriod(b, 'limit', now), now).used;
    await save(obligation('lama', 'debt', 1000000));
    assert.deepEqual(observed(), [3000000, 1000000, 0, 0, 0]);
    assert.equal(debtStatus(b, b.obligations[0], now), 'Lewat jatuh tempo');
    await save(pay('p1', 'lama', 300000));
    await save(pay('p2', 'lama', 200000));
    assert.deepEqual(observed(), [2500000, 500000, 0, 0, 0]);
    const net = () => {
        const s = overview(b);
        return s.balance + s.receivables - s.debts;
      },
      base = net();
    await assert.rejects(save(obligation('baru', 'debt', 1000000, 'bca')));
    await save(obligation('baru', 'debt', 1000000, 'bca', true));
    assert.equal(net(), base);
    assert.deepEqual(observed(), [3500000, 1500000, 0, 0, 0]);
    const first = pay('bunga', 'lama', 100000, 25000, 0, cat);
    await save(first);
    await assert.rejects(save(first));
    assert.deepEqual(observed(), [3375000, 1400000, 0, 0, 25000]);
    assert.equal(budgetUsed(), 25000);
    const linked = b.entries.find(
      (e) => e.id === b.payments.find((p) => p.id === 'bunga').entry_id,
    );
    await assert.rejects(
      save({ type: 'archive', table: 'entries', id: linked.id, archived: true }),
    );
    await assert.rejects(
      save({
        type: 'transaction',
        edit: true,
        value: { ...linked, amount: 1 },
        expectedUpdatedAt: linked.updated_at,
      }),
    );
    const stale = pay('bunga', 'lama', 100000, 5000, 2000, cat);
    await save(stale);
    await assert.rejects(save(stale));
    assert.equal(budgetUsed(), 7000);
    let payment = b.payments.find((p) => p.id === 'bunga');
    await save({ type: 'payment-void', id: payment.id, expectedUpdatedAt: payment.updated_at });
    assert.deepEqual(observed(), [3500000, 1500000, 0, 0, 0]);
    assert.equal(budgetUsed(), 0);
    await save(obligation('pinjam', 'receivable', 750000, 'bca', true));
    await save(pay('k1', 'pinjam', 250000));
    await save(pay('k2', 'pinjam', 100000));
    assert.deepEqual(observed(), [3100000, 1500000, 400000, 0, 0]);
    await save(pay('k3', 'pinjam', 400000, 15000, 0, inc));
    assert.deepEqual(observed(), [3515000, 1500000, 0, 15000, 0]);
    assert.equal(
      debtStatus(
        b,
        b.obligations.find((o) => o.id === 'pinjam'),
        now,
      ),
      'Lunas',
    );
    const before = await readBook(db.adapter);
    for (const n of [0, -1, 0.1, 500001, 2 ** 53])
      await assert.rejects(save(pay('buruk', 'lama', n)));
    db.sqlite.exec(
      "CREATE TRIGGER gagalkan BEFORE INSERT ON payments BEGIN SELECT RAISE(ABORT,'uji interupsi'); END",
    );
    await assert.rejects(save(pay('gagal', 'lama', 10000, 2500, 0, cat)));
    db.sqlite.exec('DROP TRIGGER gagalkan');
    assert.deepEqual(await readBook(db.adapter), before);
    db.sqlite.close();
    db = database(file);
    await migrate(db.adapter);
    b = await readBook(db.adapter);
    assert.deepEqual(b, before);
    assert.equal(budgetUsed(), 0);
    const o = b.obligations.find((o) => o.id === 'lama');
    await save({
      type: 'obligation-status',
      id: o.id,
      expectedUpdatedAt: o.updated_at,
      archived: true,
    });
    assert.deepEqual(observed(), [3515000, 1500000, 0, 15000, 0]);
    await assert.rejects(save(pay('arsip', 'lama', 1000)));
  } finally {
    db.sqlite.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('tenggat WIB, prioritas, arsip, pemulihan dan target yang tercapai', async () => {
  const db = database();
  try {
    await migrate(db.adapter);
    let b = await readBook(db.adapter);
    const save = async (cmd) => (b = await commitBook(db.adapter, cmd, b.revision));
    await save({ type: 'wallet', edit: false, value: wallet });
    await save({ type: 'goal', value: { ...goal, target: 3000000, due: '2024-03-31' } });
    const stats = (now) => goalStats(b, b.goals[0], Date.parse(now));
    assert.equal(stats('2024-02-29T16:59:59Z').monthly, 1500000);
    assert.equal(stats('2024-02-29T17:00:00Z').monthly, 3000000);
    assert.equal(stats('2024-03-31T17:00:00Z').status, 'Lewat tenggat');
    assert.equal(stats('2024-03-31T17:00:00Z').monthly, null);
    await save({
      type: 'allocation',
      value: { id: 'penuh', wallet_id: 'bca', goal_id: 'target', delta: 3000000 },
    });
    assert.equal(stats('2024-04-02T12:00:00Z').status, 'Tercapai');
    assert.equal(stats('2024-04-02T12:00:00Z').monthly, 0);
    for (const archived of [true, false])
      await save({
        type: 'goal-status',
        id: 'target',
        archived,
        expectedUpdatedAt: b.goals[0].updated_at,
      });
    assert.equal(stats('2024-04-02T12:00:00Z').saved, 3000000);
  } finally {
    db.sqlite.close();
  }
});

test('koreksi tanggal bunga antarperiode memperbarui anggaran dan analitik dari buku yang sama', async (t) => {
  const db = database();
  let clock = Date.parse('2024-02-29T12:00:00+07:00');
  t.mock.method(Date, 'now', () => clock);
  try {
    await migrate(db.adapter);
    let b = await readBook(db.adapter);
    const save = async (cmd) => (b = await commitBook(db.adapter, cmd, b.revision));
    await save({ type: 'wallet', edit: false, value: wallet });
    const cat = b.categories.find((c) => c.kind === 'expense').id;
    await save({
      type: 'budget',
      value: {
        id: 'b',
        name: 'Beban',
        cadence: 'month',
        amount: 100000,
        wallet_id: null,
        category_id: cat,
        from: '',
        to: '',
        renew: true,
        warnings: 15,
      },
    });
    await save({
      type: 'obligation',
      confirmWallet: false,
      value: {
        id: 'd',
        kind: 'debt',
        title: 'Utang',
        party: 'Contoh',
        principal: 1000000,
        installment: 0,
        opened: '2024-02-01',
        due: null,
        notes: '',
        wallet_id: null,
      },
    });
    const value = {
      id: 'p',
      obligation_id: 'd',
      paid: '2024-02-29',
      wallet_id: 'bca',
      principal: 100000,
      interest: 25000,
      fee: 0,
      category_id: cat,
    };
    await save({ type: 'payment', value });
    const feb = currentPeriod(b, 'b', clock);
    clock = Date.parse('2024-03-01T01:00:00+07:00');
    const mar = currentPeriod(b, 'b', clock);
    const expenses = (p) => [
      performance(b, p, clock).used,
      analyze(overview(b).entries, p).expense,
    ];
    assert.deepEqual(expenses(feb), [25000, 25000]);
    assert.deepEqual(expenses(mar), [0, 0]);
    await save({
      type: 'payment',
      expectedUpdatedAt: b.payments[0].updated_at,
      value: { ...value, paid: '2024-03-01', fee: 5000 },
    });
    assert.deepEqual(expenses(feb), [0, 0]);
    assert.deepEqual(expenses(mar), [30000, 30000]);
    await save({ type: 'payment-void', id: 'p', expectedUpdatedAt: b.payments[0].updated_at });
    assert.deepEqual(expenses(mar), [0, 0]);
    assert.equal(overview(b).balance, 3000000);
    await assert.rejects(
      save({
        type: 'obligation',
        confirmWallet: true,
        value: {
          ...b.obligations[0],
          id: 'besar',
          principal: Number.MAX_SAFE_INTEGER,
          wallet_id: 'bca',
        },
      }),
    );
    assert.equal((await readBook(db.adapter)).obligations.length, 1);
  } finally {
    db.sqlite.close();
  }
});

test('transfer saldo tersisih tidak membuka alokasi ganda di dompet tujuan', async () => {
  const db = database();
  try {
    await migrate(db.adapter);
    let b = await readBook(db.adapter);
    const save = async (c) => (b = await commitBook(db.adapter, c, b.revision));
    await save({ type: 'wallet', edit: false, value: wallet });
    await save({
      type: 'wallet',
      edit: false,
      value: { ...wallet, id: 'dana', name: 'DANA', opening: 0 },
    });
    for (const id of ['awal', 'baru']) await save({ type: 'goal', value: { ...goal, id } });
    await save({
      type: 'allocation',
      value: { id: 'a', goal_id: 'awal', wallet_id: 'bca', delta: 3000000 },
    });
    await save({
      type: 'transaction',
      edit: false,
      value: {
        id: 't',
        kind: 'transfer',
        wallet_id: 'bca',
        target_id: 'dana',
        category_id: null,
        amount: 3000000,
        occurred_at: 100,
        title: 'Pindah',
        notes: '',
      },
    });
    const next = {
      type: 'allocation',
      value: { id: 'b', goal_id: 'baru', wallet_id: 'dana', delta: 3000000 },
    };
    await assert.rejects(save(next), /Dana bebas/);
    await save({
      type: 'allocation',
      value: { id: 'r', goal_id: 'awal', wallet_id: 'bca', delta: -3000000 },
    });
    await save(next);
    assert.deepEqual(funds(b, overview(b).balance), { allocated: 3000000, free: 0, shortfall: 0 });
    assert.equal(overview(b).expense, 0);
  } finally {
    db.sqlite.close();
  }
});
