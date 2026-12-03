import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { migrate } from '../src/database/migrate.ts';

// Jalankan SQL migrasi aktual melalui SQLite pada Node. Adapter meniru batas transaksi Expo.
function database() {
  const sqlite = new DatabaseSync(':memory:');
  const adapter = {
    execAsync: (sql) => sqlite.exec(sql),
    getFirstAsync: (sql) => sqlite.prepare(sql).get(),
    async withExclusiveTransactionAsync(work) {
      sqlite.exec('BEGIN EXCLUSIVE');
      try {
        await work(this);
        sqlite.exec('COMMIT');
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  };
  return { sqlite, adapter };
}
test('instalasi kosong, arsip dan migrasi ulang mempertahankan riwayat', async () => {
  const { sqlite, adapter } = database();
  try {
    await migrate(adapter);
    assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM entries').get().n, 0);
    sqlite.exec(
      "INSERT INTO wallets(id,name) VALUES('w','Tunai'); INSERT INTO categories(id,kind,name) VALUES('c','expense','Kopi')",
    );
    const insert = sqlite.prepare("INSERT INTO entries VALUES(?, 'w', 'c', ?, 'Kopi pagi', ?, 0)");
    insert.run('t', 'expense', 25000);
    for (const amount of [0, -1, 1.5, 2 ** 53])
      assert.throws(() => insert.run('u', 'expense', amount));
    assert.throws(() => insert.run('u', 'income', 25000));
    assert.throws(() => sqlite.exec("DELETE FROM wallets WHERE id='w'"));
    sqlite.exec("UPDATE categories SET archived=1, name='Minum' WHERE id='c'");
    await migrate(adapter);
    assert.equal(sqlite.prepare('SELECT amount FROM entries').get().amount, 25000);
    assert.equal(sqlite.prepare('PRAGMA user_version').get().user_version, 1);
  } finally {
    sqlite.close();
  }
});
test('basis data versi baru tetap utuh saat dibuka oleh aplikasi lama', async () => {
  const { sqlite, adapter } = database();
  try {
    sqlite.exec('PRAGMA user_version=2; CREATE TABLE future(value TEXT)');
    await assert.rejects(migrate(adapter), /belum didukung/);
    assert.doesNotThrow(() => sqlite.prepare('SELECT * FROM future').all());
    assert.equal(sqlite.prepare('PRAGMA user_version').get().user_version, 2);
  } finally {
    sqlite.close();
  }
});
test('migrasi gagal di tengah jalan membatalkan perubahan', async () => {
  const { sqlite, adapter } = database();
  try {
    sqlite.exec('CREATE TABLE categories(id INTEGER)');
    await assert.rejects(migrate(adapter));
    assert.equal(
      sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name='wallets'").get().n,
      0,
    );
    assert.equal(sqlite.prepare('PRAGMA user_version').get().user_version, 0);
  } finally {
    sqlite.close();
  }
});
