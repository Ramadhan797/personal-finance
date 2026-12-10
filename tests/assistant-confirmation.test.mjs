import assert from 'node:assert/strict';
import test from 'node:test';
import { database } from './sqlite-adapter.mjs';
import { migrate } from '../src/database/migrate.ts';
import { commitBook, readBook } from '../src/repositories/sqlBook.ts';

test('konfirmasi SQLite menolak sesi lama, rollback saat terkunci, dan menolak draf ganda', async () => {
  const { adapter, sqlite } = database();
  try {
    await migrate(adapter);
    await adapter.runAsync("INSERT INTO wallets(id,name,opening) VALUES('w','Dompet Uji',50000)");
    const before = await readBook(adapter);
    const category = before.categories.find((c) => c.kind === 'expense');
    const command = {
      type: 'transaction',
      edit: false,
      value: {
        id: 'draf-1',
        title: 'Kopi',
        kind: 'expense',
        amount: 25000,
        wallet_id: 'w',
        category_id: category.id,
        target_id: null,
        notes: '',
        occurred_at: Date.parse('2026-12-07T17:00:00Z'),
      },
    };
    const expired = new AbortController();
    expired.abort();
    await assert.rejects(commitBook(adapter, command, before.revision, expired.signal), /Sesi/);
    const closing = new AbortController();
    const interrupted = {
      ...adapter,
      runAsync: async (...args) => {
        const result = await adapter.runAsync(...args);
        closing.abort();
        return result;
      },
    };
    await assert.rejects(commitBook(interrupted, command, before.revision, closing.signal), /Sesi/);
    assert.deepEqual(await readBook(adapter), before);
    const saved = await commitBook(adapter, command, before.revision);
    await assert.rejects(commitBook(adapter, command, before.revision), /Data berubah/);
    await assert.rejects(commitBook(adapter, command, saved.revision), /sudah disimpan/);
    assert.equal((await readBook(adapter)).entries.length, 1);
  } finally {
    sqlite.close();
  }
});
