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
    assert.equal(sqlite.prepare('PRAGMA user_version').get().user_version, 4);
  } finally {
    sqlite.close();
  }
});
