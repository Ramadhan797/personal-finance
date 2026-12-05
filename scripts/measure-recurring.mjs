// Pengukuran dengan SQLite sementara, terpisah dari buku pengguna.
import { performance } from 'node:perf_hooks';
import { database } from '../tests/sqlite-adapter.mjs';
import { migrate } from '../src/database/migrate.ts';
import { readBook, commitBook } from '../src/repositories/sqlBook.ts';
import { calendar } from '../src/domain/financialCalendar.ts';
import { overview } from '../src/domain/summary.ts';
import { dateKey } from '../src/utils/jakarta.ts';

const { sqlite, adapter } = database(),
  day = dateKey(Date.now());
try {
  await migrate(adapter);
  const category = sqlite
    .prepare("SELECT id FROM categories WHERE kind='expense' LIMIT 1")
    .get().id;
  sqlite.exec("BEGIN;INSERT INTO wallets(id,name,opening) VALUES('w','Contoh',100000000)");
  const entry = sqlite.prepare(
    "INSERT INTO entries(id,wallet_id,category_id,kind,title,amount,occurred_at) VALUES(?,'w',?,'expense','Contoh',1000,?)",
  );
  for (let i = 0; i < 10000; i++) entry.run('e' + i, category, Date.now() - i * 3600000);
  const schedule = sqlite.prepare("INSERT INTO schedules VALUES(?,'active',0,0)");
  const rule = sqlite.prepare(
    "INSERT INTO schedule_rules(id,schedule_id,issued,effective,until,cursor,title,kind,subscription,amount,interest,fee,wallet_id,category_id,obligation_id,anchor,ends,frequency,step,automatic,lead,notes) VALUES(?,?,0,?,NULL,0,'Tagihan','expense',1,54000,0,0,'w',?,NULL,?,NULL,'month',1,1,3,'')",
  );
  for (let i = 0; i < 100; i++) {
    const id = 's' + i;
    schedule.run(id);
    rule.run('r' + i, id, day, category, day);
  }
  sqlite.exec('COMMIT');
  const samples = { baca: [], ringkasan: [], kalender: [], batch: [] };
  for (let i = 0; i < 5; i++) {
    let t = performance.now();
    const b = await readBook(adapter);
    samples.baca.push(performance.now() - t);
    t = performance.now();
    overview(b);
    samples.ringkasan.push(performance.now() - t);
    t = performance.now();
    calendar(b, day);
    samples.kalender.push(performance.now() - t);
    t = performance.now();
    const next = await commitBook(adapter, { type: 'schedule-run' }, b.revision);
    samples.batch.push(performance.now() - t);
    if (next.entries.length - b.entries.length !== 16)
      throw new Error('Batch pengukuran tidak lengkap.');
  }
  console.log(
    'Median lima putaran, ms:',
    Object.fromEntries(
      Object.entries(samples).map(([k, s]) => [
        k,
        Number(s.toSorted((a, b) => a - b)[2].toFixed(1)),
      ]),
    ),
  );
} finally {
  sqlite.close();
}
