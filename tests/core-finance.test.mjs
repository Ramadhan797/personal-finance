import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { database } from './sqlite-adapter.mjs';
import { migrate } from '../src/database/migrate.ts';
import { v1 } from '../src/database/migrations/v1.ts';
import { readBook, commitBook } from '../src/repositories/sqlBook.ts';
import { overview } from '../src/domain/summary.ts';
import { availableCategory, orderedCategories } from '../src/domain/catalog.ts';
import { parseJakarta, jakartaInput } from '../src/utils/jakarta.ts';
const wallet = (id, opening = 0) => ({
  id,
  name: id,
  type: 'bank',
  opening,
  icon: '◈',
  color: '#E3B53C',
});
const category = (name, parent_id = null, kind = 'expense') => ({
  id: name,
  name,
  parent_id,
  kind,
  icon: '◆',
  color: '#00C2CB',
  position: 0,
});
test('Buku SQLite lokal', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'buku-')),
    file = join(dir, 'keuangan.db');
  let { sqlite, adapter } = database(file);
  try {
    await migrate(adapter);
    let book = await readBook(adapter);
    const save = async (c) => (book = await commitBook(adapter, c, book.revision));
    const cat = (name) => book.categories.find((c) => c.name === name)?.id;
    const txn = (id, kind, amount, category_id = null, target_id = null) => ({
      id,
      kind,
      amount,
      category_id,
      target_id,
      wallet_id: 'BCA',
      title: id,
      notes: '',
      occurred_at: 1750000000000,
    });
    const add = (value) => save({ type: 'transaction', value, edit: false });
    const totals = (balance, income, expense) => {
      const s = overview(book);
      assert.deepEqual([s.balance, s.income, s.expense], [balance, income, expense]);
      return s;
    };
    await t.test('A · saldo awal terpisah dari pemasukan', async () => {
      assert.equal(book.categories.length, 25);
      assert.equal(book.entries.length, 0);
      await save({ type: 'wallet', value: wallet('BCA', 1000000), edit: false, onboard: true });
      assert.equal(book.onboarded, true);
      totals(1000000, 0, 0);
    });
    await t.test('B · pengeluaran Makanan', async () => {
      await add(txn('makan', 'expense', 25000, cat('Makanan')));
      assert.equal(totals(975000, 0, 25000).balances.get('BCA'), 975000);
    });
    await t.test('C · Bensin bawaan dan kategori Servis Motor buatan pengguna', async () => {
      await save({ type: 'category', value: category('Servis Motor'), edit: false });
      assert.ok(cat('Servis Motor'));
      await add(txn('isi bensin', 'expense', 50000, cat('Bensin')));
      totals(925000, 0, 75000);
    });
    await t.test('D · pemasukan Freelance', async () => {
      await add(txn('honor', 'income', 350000, cat('Freelance')));
      totals(1275000, 350000, 75000);
    });
    await t.test('E · transfer atomik tanpa arus kas ganda', async () => {
      await save({ type: 'wallet', edit: false, value: wallet('DANA') });
      await add(txn('isi dana', 'transfer', 100000, null, 'DANA'));
      const { balances } = totals(1275000, 350000, 75000);
      assert.equal(balances.get('BCA'), 1175000);
      assert.equal(balances.get('DANA'), 100000);
    });
    await t.test('F · edit nominal', async () => {
      await save({
        type: 'transaction',
        edit: true,
        expectedUpdatedAt: book.entries.find((e) => e.id === 'isi bensin').updated_at,
        value: txn('isi bensin', 'expense', 60000, cat('Bensin')),
      });
      totals(1265000, 350000, 85000);
    });
    await t.test('G · hapus Makanan dan hitung ulang', async () => {
      await save({ type: 'archive', table: 'entries', id: 'makan', archived: true });
      totals(1290000, 350000, 60000);
    });
    await t.test('H · arsip mempertahankan referensi historis', async () => {
      await save({ type: 'archive', table: 'categories', id: cat('Bensin'), archived: true });
      assert.equal(overview(book).entries.find((e) => e.id === 'isi bensin').category, 'Bensin');
      assert.ok(
        !book.categories
          .filter((c) => availableCategory(c, book.categories))
          .some((c) => c.name === 'Bensin'),
      );
      await assert.rejects(add(txn('baru', 'expense', 1, cat('Bensin'))));
    });
    await t.test('I · tutup berkas dan buka ulang', async () => {
      const before = await readBook(adapter);
      sqlite.close();
      ({ sqlite, adapter } = database(file));
      await migrate(adapter);
      book = await readBook(adapter);
      assert.deepEqual(book, before);
      totals(1290000, 350000, 60000);
    });
    await t.test(
      'K · nominal, duplikasi, siklus, konflik, batas agregat dan rollback transfer',
      async () => {
        for (const n of [-1, 0, 0.1, NaN, 2 ** 53])
          await assert.rejects(add(txn('rusak', 'expense', n, cat('Makanan'))));
        await assert.rejects(add(txn('asal=tujuan', 'transfer', 100, null, 'BCA')));
        await assert.rejects(add(txn('isi dana', 'transfer', 100, null, 'DANA')));
        await assert.rejects(
          save({
            type: 'category',
            edit: false,
            value: { ...category('duplikat'), name: '  seRVis   MOTOR ' },
          }),
        );
        await save({ type: 'category', edit: false, value: category('Anak', cat('Servis Motor')) });
        await assert.rejects(
          save({
            type: 'category',
            edit: true,
            expectedUpdatedAt: book.categories.find((c) => c.id === 'Servis Motor').updated_at,
            value: category('Servis Motor', 'Anak'),
          }),
        );
        await assert.rejects(
          save({ type: 'category', edit: false, value: category('Salah jenis', cat('Gaji')) }),
        );
        await assert.rejects(
          save({ type: 'category', edit: false, value: category('Yatim', 'hilang') }),
        );
        await assert.rejects(add(txn('overflow', 'income', Number.MAX_SAFE_INTEGER, cat('Gaji'))));
        const before = await readBook(adapter);
        sqlite.exec(
          "CREATE TRIGGER gagal BEFORE UPDATE ON settings BEGIN SELECT RAISE(ABORT,'hentikan sesudah insert'); END",
        );
        await assert.rejects(add(txn('rollback', 'transfer', 75, null, 'DANA')));
        sqlite.exec('DROP TRIGGER gagal');
        assert.deepEqual(await readBook(adapter), before);
        await assert.rejects(
          commitBook(
            adapter,
            { type: 'wallet', edit: false, value: wallet('terlambat') },
            book.revision - 1,
          ),
        );
      },
    );
    await t.test('Koreksi, saldo negatif, arsip/pulih dompet dan kategori, urutan', async () => {
      await add(txn('koreksi', 'decrease', 2000000));
      assert.equal(totals(-710000, 350000, 60000).balances.get('BCA'), -810000);
      await save({ type: 'archive', id: 'BCA', table: 'wallets', archived: true });
      totals(-710000, 350000, 60000);
      await assert.rejects(add(txn('arsip', 'income', 1, cat('Gaji'))));
      await save({ type: 'archive', id: 'BCA', table: 'wallets', archived: false });
      await save({ type: 'archive', id: cat('Bensin'), table: 'categories', archived: false });
      await save({
        type: 'category',
        edit: true,
        expectedUpdatedAt: book.categories.find((c) => c.name === 'Bensin').updated_at,
        value: { ...book.categories.find((c) => c.name === 'Bensin'), name: 'BBM' },
      });
      assert.equal(overview(book).entries.find((e) => e.id === 'isi bensin').category, 'BBM');
      await save({ type: 'move', id: cat('BBM'), step: -1 });
      assert.equal(
        orderedCategories(book.categories.filter((c) => c.kind === 'expense' && !c.parent_id))[1]
          .name,
        'BBM',
      );
    });
  } finally {
    sqlite.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
test('J · migrasi v1 terisi, rollback lalu ulang tanpa kehilangan data', async () => {
  const { sqlite, adapter } = database();
  try {
    sqlite.exec(v1);
    sqlite.exec(
      "PRAGMA user_version=1; INSERT INTO wallets VALUES('w','Lama',0); INSERT INTO categories VALUES('c','expense','Makanan',NULL,NULL,1,NULL); INSERT INTO entries VALUES('e','w','c','expense','Lama',321,123)",
    );
    const original = adapter.runAsync;
    await assert.rejects(
      migrate({
        ...adapter,
        runAsync: async (sql, ...args) => {
          if (sql.startsWith('INSERT INTO categories')) throw Error('Interupsi');
          return original(sql, ...args);
        },
      }),
    );
    assert.equal(sqlite.prepare('PRAGMA user_version').get().user_version, 1);
    assert.equal(sqlite.prepare('SELECT amount FROM entries').get().amount, 321);
    await migrate(adapter);
    const b = await readBook(adapter);
    assert.equal(b.onboarded, true);
    assert.equal(b.entries[0].category_id, 'c');
    assert.equal(b.categories.filter((c) => c.name === 'Makanan').length, 1);
    assert.equal(b.categories.find((c) => c.id === 'c').archived, 1);
    assert.equal(overview(b).balance, -321);
    assert.deepEqual(sqlite.prepare('PRAGMA foreign_key_check').all(), []);
  } finally {
    sqlite.close();
  }
});
test('Batas tanggal Jakarta, tahun kabisat dan format tidak sah', () => {
  assert.equal(jakartaInput(Date.UTC(2024, 1, 28, 17)), '2024-02-29 00:00');
  assert.equal(parseJakarta('2024-02-29 00:00'), Date.UTC(2024, 1, 28, 17));
  assert.equal(parseJakarta('2025-02-29 00:00'), null);
  assert.equal(parseJakarta('2026-01-01 24:01'), null);
});

test('Formulir lama tidak dapat menimpa edit tab lain setelah memuat ulang revisi', async () => {
  const { sqlite, adapter } = database();
  try {
    await migrate(adapter);
    const initial = await commitBook(
      adapter,
      { type: 'wallet', value: wallet('BCA'), edit: false },
      0,
    );
    const edit = { type: 'wallet', edit: true, expectedUpdatedAt: initial.wallets[0].updated_at };
    const updated = await commitBook(
      adapter,
      { ...edit, value: { ...wallet('BCA'), name: 'Nama terbaru' } },
      initial.revision,
    );
    const stale = { ...edit, value: { ...wallet('BCA'), name: 'Draf lama' } };
    await assert.rejects(commitBook(adapter, stale, initial.revision), /Data berubah/);
    await assert.rejects(commitBook(adapter, stale, updated.revision), /sudah diubah/);
    assert.equal((await readBook(adapter)).wallets[0].name, 'Nama terbaru');
  } finally {
    sqlite.close();
  }
});
