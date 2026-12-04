import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { migrate } from '../src/database/migrate.ts';
import { v1 } from '../src/database/migrations/v1.ts';
import { v2 } from '../src/database/migrations/v2.ts';
import { readBook, commitBook } from '../src/repositories/sqlBook.ts';
import { freshBook } from '../src/domain/catalog.ts';
import { applyCommand } from '../src/domain/commands.ts';
import { currentPeriod, performance, previousPeriods } from '../src/domain/budgets.ts';
import { parseJakarta } from '../src/utils/jakarta.ts';
import { database } from './sqlite-adapter.mjs';
const at = (date) => parseJakarta(date + ' 00:00');
const input = (id, amount, category_id = null) => ({
  id,
  name: id,
  amount,
  category_id,
  wallet_id: null,
  cadence: 'month',
  from: '',
  to: '',
  renew: true,
  warnings: 15,
});
test('SQLite A–I · batas kategori, koreksi, cakupan, perpanjangan dan buka ulang', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'anggaran-')),
    path = join(dir, 'uji.db');
  let { sqlite, adapter } = database(path),
    clock = at('2024-02-29');
  t.mock.method(Date, 'now', () => clock);
  try {
    await migrate(adapter);
    let book = await readBook(adapter);
    const save = async (cmd) => (book = await commitBook(adapter, cmd, book.revision));
    const limit = (id, amount, cat = null, extra = {}) =>
      save({
        type: 'budget',
        expectedUpdatedAt: book.budgets.find((b) => b.id === id)?.updated_at,
        value: { ...input(id, amount, cat), ...extra },
      });
    const result = (id) => performance(book, currentPeriod(book, id, clock), clock);
    const category = (name) => book.categories.find((c) => c.name === name).id;
    const transaction = (id, amount, cat, extra = {}) => {
      const old = book.entries.find((e) => e.id === id);
      return save({
        type: 'transaction',
        edit: !!old,
        expectedUpdatedAt: old?.updated_at,
        value: {
          id,
          amount,
          category_id: cat,
          kind: 'expense',
          title: id,
          wallet_id: 'BCA',
          target_id: null,
          notes: '',
          occurred_at: clock,
          ...extra,
        },
      });
    };
    for (const id of ['BCA', 'DANA'])
      await save({
        type: 'wallet',
        edit: false,
        value: { id, name: id, type: 'bank', opening: 1000000, icon: '◆', color: '#E3B53C' },
      });
    const food = category('Makanan'),
      gas = category('Bensin');
    await limit('Makan', 1000000, food);
    await limit('Bahan bakar', 500000, gas);
    assert.equal(result('Makan').used, 0);
    await transaction('siang', 650000, food);
    await transaction('isi', 450000, gas);
    const summary = (id) => {
      const r = result(id);
      return [r.used, r.remaining, r.percent, r.over];
    };
    assert.deepEqual(summary('Makan'), [650000, 350000, 65, 0]);
    assert.deepEqual(summary('Bahan bakar'), [450000, 50000, 90, 0]);
    assert.deepEqual(result('Bahan bakar').reached, [50, 75, 90]);
    await transaction('tambahan', 100000, gas);
    assert.deepEqual(summary('Bahan bakar'), [550000, -50000, 110, 50000]);
    assert.equal(result('Bahan bakar').status, 'Melebihi anggaran');
    await transaction('tambahan', 50000, gas);
    assert.equal(result('Bahan bakar').percent, 100);
    await save({ type: 'archive', table: 'entries', id: 'tambahan', archived: true });
    assert.equal(result('Bahan bakar').percent, 90);
    await transaction('transfer', 100000, null, { kind: 'transfer', target_id: 'DANA' });
    await transaction('koreksi', 100, null, { kind: 'decrease' });
    await transaction('gaji', 1000, category('Gaji'), { kind: 'income' });
    await save({
      type: 'category',
      edit: false,
      value: {
        id: 'servis',
        name: 'Servis Motor',
        parent_id: gas,
        kind: 'expense',
        icon: '◆',
        color: '#E3B53C',
        position: 0,
      },
    });
    await limit('Semua', 2000000);
    await limit('Servis', 200000, 'servis');
    await limit('Tunai', 300000, null, { wallet_id: 'DANA' });
    await transaction('bengkel', 50000, 'servis', { wallet_id: 'DANA' });
    assert.deepEqual(
      ['Semua', 'Bahan bakar', 'Servis', 'Tunai'].map((id) => result(id).used),
      [1150000, 500000, 50000, 50000],
    );
    assert.equal(book.budget_alerts.filter((a) => a.budget_id === 'Bahan bakar').length, 4);
    await save({ type: 'archive', table: 'categories', id: 'servis', archived: true });
    assert.equal(result('Servis').used, 50000);
    const start = currentPeriod(book, 'Semua', clock).start;
    clock = at('2024-03-01');
    assert.equal(result('Semua').used, 0);
    await limit('Semua', 3000000);
    const prev = previousPeriods(book, 'Semua', clock);
    assert.deepEqual(
      prev.map((p) => [p.start, p.end, p.rule.amount]),
      [[start, clock, 2000000]],
    );
    assert.equal(performance(book, prev[0], clock).used, 1150000);
    // Koreksi buku di bulan Maret untuk transaksi Februari, termasuk transaksi dalam kategori arsip.
    const priorAlerts = book.budget_alerts.map((a) => a.id);
    await transaction('bengkel', 60000, 'servis', { wallet_id: 'DANA', occurred_at: clock - 1 });
    assert.equal(performance(book, prev[0], clock).used, 1160000);
    await save({ type: 'archive', table: 'entries', id: 'siang', archived: true });
    assert.equal(performance(book, prev[0], clock).used, 510000);
    assert.equal(performance(book, prev[0], clock).amount, 2000000);
    assert.equal(result('Semua').used, 0);
    assert.deepEqual(
      book.budget_alerts.map((a) => a.id),
      priorAlerts,
    );
    sqlite.close();
    ({ sqlite, adapter } = database(path));
    await migrate(adapter);
    const reopened = await readBook(adapter);
    assert.deepEqual(
      reopened.budget_rules.map((r) => ({ ...r })).toSorted((a, b) => a.id.localeCompare(b.id)),
      book.budget_rules.map((r) => ({ ...r })).toSorted((a, b) => a.id.localeCompare(b.id)),
    );
    assert.equal(currentPeriod(reopened, 'Semua', clock).rule.amount, 3000000);
    assert.deepEqual(reopened.budget_alerts, book.budget_alerts);
    assert.equal(
      performance(reopened, previousPeriods(reopened, 'Semua', clock)[0], clock).used,
      510000,
    );
  } finally {
    sqlite.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
test('J · migrasi v2 terisi dan rollback DDL v3', async () => {
  const { sqlite, adapter } = database();
  try {
    sqlite.exec(v1);
    sqlite.exec(v2);
    sqlite.exec(
      "PRAGMA user_version=2; INSERT INTO wallets(id,name) VALUES('w','Uji'); INSERT INTO categories(id,kind,name) VALUES('c','expense','Uji'); INSERT INTO entries(id,wallet_id,category_id,kind,title,amount,occurred_at) VALUES('e','w','c','expense','Uji',123,0); UPDATE settings SET revision=9,onboarded=1;",
    );
    const legacy = () =>
      ['wallets', 'categories', 'entries', 'settings'].map((table) =>
        sqlite.prepare('SELECT * FROM ' + table).all(),
      );
    const before = legacy();
    sqlite.exec('CREATE TABLE budget_rules(sentinel TEXT)');
    await assert.rejects(migrate(adapter));
    assert.equal(sqlite.prepare('PRAGMA user_version').get().user_version, 2);
    assert.equal(
      sqlite.prepare("SELECT count(*) n FROM sqlite_master WHERE name='budgets'").get().n,
      0,
    );
    sqlite.exec('DROP TABLE budget_rules');
    await migrate(adapter);
    await migrate(adapter);
    assert.equal(sqlite.prepare('PRAGMA user_version').get().user_version, 3);
    assert.deepEqual(legacy(), before);
  } finally {
    sqlite.close();
  }
});
test('batas WIB, Senin, tahun kabisat, rentang khusus, arsip dan batas integer', () => {
  const clock = at('2024-02-29');
  let book = freshBook();
  const write = (cmd, t = clock) => (book = applyCommand(book, cmd, book.revision, t));
  const create = (cadence, extra = {}) =>
    write({ type: 'budget', value: { ...input(cadence, 1000), cadence, ...extra } });
  for (const amount of [0, -1, 1.1, NaN, 2 ** 53]) assert.throws(() => create('day', { amount }));
  for (const cadence of ['day', 'week', 'month', 'year', 'custom'])
    create(cadence, { from: '2024-02-28', to: '2024-02-29' });
  assert.equal(currentPeriod(book, 'week', clock).start, at('2024-02-26'));
  assert.equal(currentPeriod(book, 'year', clock).end, at('2025-01-01'));
  assert.equal(currentPeriod(book, 'day', at('2024-03-01') - 1).start, clock);
  assert.equal(currentPeriod(book, 'custom', at('2024-03-01')).end, at('2024-03-03'));
  const arch = (archived, t) =>
    write(
      {
        type: 'budget-archive',
        id: 'month',
        archived,
        expectedUpdatedAt: book.budgets.find((b) => b.id === 'month').updated_at,
      },
      t,
    );
  arch(true, clock);
  assert.equal(currentPeriod(book, 'month', at('2024-05-10')), null);
  arch(false, at('2024-05-10'));
  assert.equal(currentPeriod(book, 'month', at('2024-05-10')).start, at('2024-05-10'));
  create('day', { id: 'sekali', renew: false });
  assert.equal(currentPeriod(book, 'sekali', clock + 86400000), null);
  const p = currentPeriod(book, 'day', clock);
  book.entries = [Number.MAX_SAFE_INTEGER, 1].map((amount) => ({
    kind: 'expense',
    amount,
    occurred_at: clock,
  }));
  assert.throws(() => performance(book, p, clock), /aman/);
});

test('pulih pada hari pengarsipan mempertahankan periode dan identitas peringatan', () => {
  const day = at('2024-02-15');
  let book = freshBook();
  const write = (cmd) => (book = applyCommand(book, cmd, book.revision, day));
  write({ type: 'budget', value: input('bulanan', 500000) });
  write({
    type: 'wallet',
    edit: false,
    value: {
      id: 'w',
      name: 'Dompet uji',
      type: 'bank',
      opening: 1000000,
      icon: '◆',
      color: '#E3B53C',
    },
  });
  write({
    type: 'transaction',
    edit: false,
    value: {
      id: 'e',
      amount: 450000,
      wallet_id: 'w',
      target_id: null,
      kind: 'expense',
      notes: '',
      title: 'Belanja uji',
      category_id: book.categories.find((c) => c.name === 'Bensin').id,
      occurred_at: at('2024-02-14'),
    },
  });
  const before = currentPeriod(book, 'bulanan', day);
  const alerts = book.budget_alerts;
  for (const archived of [true, false])
    write({
      type: 'budget-archive',
      id: 'bulanan',
      archived,
      expectedUpdatedAt: book.budgets[0].updated_at,
    });
  const after = currentPeriod(book, 'bulanan', day);
  assert.equal(after.start, before.start);
  assert.equal(after.end, before.end);
  assert.equal(performance(book, after, day).used, 450000);
  assert.deepEqual(book.budget_alerts, alerts);
});

test('riwayat perpanjangan melewati dua Februari dan paginasi tanpa periode ganda', () => {
  const original = freshBook();
  const book = applyCommand(
    original,
    { type: 'budget', value: input('bulan', 1000000) },
    original.revision,
    at('2023-01-31'),
  );
  const before = at('2024-03-03');
  const first = previousPeriods(book, 'bulan', before, 6);
  const second = previousPeriods(book, 'bulan', first.at(-1).start, 12);
  const periods = [...first, ...second];
  assert.equal(periods.length, 14);
  assert.equal(new Set(periods.map((p) => p.start)).size, 14);
  assert.equal(currentPeriod(book, 'bulan', before).start, at('2024-03-01'));
  for (let i = 1; i < periods.length; i++) assert.equal(periods[i].end, periods[i - 1].start);
  for (const [date, length] of [
    ['2023-02-01', 28],
    ['2024-02-01', 29],
  ]) {
    const period = periods.find((p) => p.start === at(date));
    assert.equal((period.end - period.start) / 86400000, length);
  }
  assert.equal(book.entries.length, 0);
  assert.equal(book.budget_rules.length, 1);
});
