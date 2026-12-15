// Jalankan pada Linux dengan Node versi proyek. Basis data sementara hanya berisi data sintetis.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { database } from '../tests/sqlite-adapter.mjs';
import { migrate } from '../src/database/migrate.ts';
import { readBook } from '../src/repositories/sqlBook.ts';

for (const count of [1000, 10000]) {
  const dir = mkdtempSync(join(tmpdir(), 'ukur-sqlite-'));
  const { sqlite, adapter } = database(join(dir, 'sintetis.db'));
  try {
    await migrate(adapter);
    const epoch = Date.parse('2026-12-10T05:00:00Z');
    sqlite.exec("BEGIN; INSERT INTO wallets(id,name) VALUES ('bank','Bank Uji')");
    const insert = sqlite.prepare(
      "INSERT INTO entries(id,wallet_id,category_id,kind,title,amount,occurred_at) VALUES (?,'bank',?,?,?,10000,?)",
    );
    for (let i = 0; i < count; i++) {
      const kind = i % 4 === 0 ? 'income' : 'expense';
      insert.run('test-' + i, 'awal-' + kind + '-0', kind, 'Uji #' + i, epoch - i * 60000);
    }
    sqlite.exec('UPDATE settings SET onboarded=1, revision=1; COMMIT');
    const samples = [];
    for (let i = 0; i < 36; i++) {
      const start = performance.now();
      const book = await readBook(adapter);
      const elapsed = performance.now() - start;
      assert.equal(book.entries.length, count);
      if (i >= 5) samples.push(elapsed);
    }
    samples.sort((a, b) => a - b);
    console.log(
      JSON.stringify({
        count,
        median_ms: +samples[15].toFixed(3),
        p95_ms: +samples[29].toFixed(3),
      }),
    );
  } finally {
    sqlite.close();
    rmSync(dir, { recursive: true, force: true });
  }
}
