import test from 'node:test';
import assert from 'node:assert/strict';
import { database } from './sqlite-adapter.mjs';
import { migrate } from '../src/database/migrate.ts';
import { readBook, replaceSqlBook, commitBook } from '../src/repositories/sqlBook.ts';
import { applyCommand } from '../src/domain/commands.ts';
import { freshBook } from '../src/domain/catalog.ts';
import { createBackup, serializeBook } from '../src/backup/format.ts';
import { cipher, unseal } from '../src/backup/platform.ts';
import { inspectBackup, maxBytes, requiresSafety } from '../src/backup/restore.ts';
import { validateBook } from '../src/backup/validate.ts';
const pass = 'empat kata sintetis untuk pengujian';
const day = Date.parse('2024-01-31T00:00:00Z');
const ok = async () => {};
function fixture() {
  let b = freshBook();
  const save = (c) => {
    b = applyCommand(b, c, b.revision, day);
  };
  const wallet = {
    id: 'w',
    name: 'Contoh',
    type: 'bank',
    opening: 3000000,
    icon: '◆',
    color: '#E3B53C',
  };
  save({ type: 'wallet', value: wallet, edit: false, onboard: true });
  const category_id = b.categories.find((c) => c.kind === 'expense').id;
  save({
    type: 'budget',
    value: {
      id: 'b',
      name: 'Batas',
      amount: 60000,
      cadence: 'month',
      from: '',
      to: '',
      renew: true,
      warnings: 15,
      category_id,
      wallet_id: null,
    },
  });
  save({
    type: 'schedule',
    id: 's',
    terms: {
      title: 'Contoh',
      kind: 'expense',
      subscription: 1,
      amount: 54000,
      interest: 0,
      fee: 0,
      wallet_id: 'w',
      category_id,
      obligation_id: null,
      anchor: '2024-01-31',
      ends: null,
      frequency: 'month',
      step: 1,
      automatic: 1,
      lead: 1,
      notes: '',
    },
  });
  save({ type: 'schedule-run' });
  b.goals.push({
    id: 'g',
    name: 'Uji',
    target: 20000,
    due: null,
    description: '',
    icon: '◆',
    color: '#E3B53C',
    priority: 'normal',
    wallet_id: 'w',
    created_at: day,
    updated_at: day,
    archived: 1,
  });
  b.allocations.push({ id: 'a', goal_id: 'g', wallet_id: 'w', delta: 1000, created_at: day });
  b.obligations.push({
    id: 'o',
    kind: 'debt',
    title: 'Uji',
    party: 'Contoh',
    principal: 20000,
    opened: '2024-01-01',
    due: null,
    notes: '',
    installment: 0,
    wallet_id: null,
    created_at: day,
    updated_at: day,
    archived: 0,
  });
  b.payments.push({
    id: 'p',
    obligation_id: 'o',
    wallet_id: 'w',
    paid: '2024-01-31',
    principal: 5000,
    interest: 0,
    fee: 0,
    entry_id: null,
    archived: 0,
    created_at: day,
    updated_at: day,
  });
  return b;
}
const encrypt = (b) => createBackup(b, pass, pass, cipher, new AbortController().signal);
test('putaran .kpc seluruh koleksi ke SQLite; proses ulang jatuh tempo tetap tunggal', async () => {
  const source = fixture(),
    preview = await inspectBackup(await encrypt(source), pass, unseal);
  assert.deepEqual(preview.book, source);
  const db = database();
  try {
    await migrate(db.adapter);
    const restored = await replaceSqlBook(db.adapter, preview.book, 0, null, ok);
    const stored = await readBook(db.adapter);
    assert.equal(serializeBook(stored), serializeBook({ ...source, revision: 1 }));
    const next = applyCommand(stored, { type: 'schedule-run' }, restored.revision, day);
    assert.deepEqual(next.entries, stored.entries);
    assert.deepEqual(next.occurrences, stored.occurrences);
  } finally {
    db.sqlite.close();
  }
});
test('KDF dibatasi sebelum derivasi; sandi, header dan ciphertext yang salah ditolak', async () => {
  const raw = await encrypt(fixture()),
    env = JSON.parse(raw);
  let calls = 0;
  for (const mutation of [
    { iterations: 999999999 },
    { version: 2 },
    { schema: { sqlite: 6, indexedDB: 4 } },
    { salt: 'xyz' },
  ]) {
    const header = JSON.stringify({ ...JSON.parse(env.header), ...mutation });
    await assert.rejects(
      inspectBackup(JSON.stringify({ ...env, header }), pass, async () => {
        calls++;
      }),
    );
  }
  await assert.rejects(
    inspectBackup('x'.repeat(maxBytes + 1), pass, async () => {
      calls++;
    }),
  );
  assert.equal(calls, 0);
  await assert.rejects(inspectBackup(raw, 'salah', unseal), /rusak/);
  await assert.rejects(
    inspectBackup(JSON.stringify({ ...env, header: env.header + ' ' }), pass, unseal),
    /rusak/,
  );
  await assert.rejects(
    inspectBackup(
      JSON.stringify({
        ...env,
        ciphertext: (env.ciphertext[0] === 'A' ? 'B' : 'A') + env.ciphertext.slice(1),
      }),
      pass,
      unseal,
    ),
    /rusak/,
  );
});
test('tipe, hubungan, identitas, nominal dan integritas keuangan', () => {
  for (const mutate of [
    (b) => b.wallets.push(b.wallets[0]),
    (b) => (b.entries[0].wallet_id = 'hilang'),
    (b) => (b.wallets[0].opening = 2 ** 53),
    (b) => (b.categories[0].parent_id = b.categories[0].id),
    (b) => (b.payments[0].principal = 30000),
    (b) => (b.allocations[0].delta = -1),
    (b) => (b.revision = '0'),
    (b) => (b.occurrences[0].id = 'lain'),
    (b) => (b.occurrences = []),
    (b) => (b.schedule_rules[0].step = 0),
    (b) => (b.budget_rules[0].amount = -1),
    (b) => {
      const rule = b.budget_rules[0];
      rule.start += 1;
      rule.id = JSON.stringify([rule.budget_id, rule.start]);
    },
    (b) => (b.budget_alerts[0].id = 'asing'),
    (b) => {
      const payment = b.payments[0];
      payment.interest = 10;
      payment.entry_id = 'pembayaran:' + payment.id;
      b.entries.push({ ...b.entries[0], id:payment.entry_id, amount:10, occurred_at:day - 86400000 });
    },
    (b) => (b.session = true),
    (b) => (b.obligations[0].opened = '2024-02-31'),
    (b) => (b.entries[0].pinVerifier = 'x'),
  ]) {
    const b = fixture();
    mutate(b);
    assert.throws(() => validateBook(b));
  }
});
test('pengaman wajib, revisi tujuan, rollback interupsi, penghapusan penuh', async () => {
  const db = database();
  try {
    await migrate(db.adapter);
    await replaceSqlBook(db.adapter, fixture(), 0, null, ok);
    const old = await readBook(db.adapter),
      replacement = freshBook();
    await assert.rejects(
      replaceSqlBook(db.adapter, replacement, old.revision, null, ok),
      /pengaman/,
    );
    const safety = (await inspectBackup(await encrypt(old), pass, unseal)).book;
    let steps = 0;
    await assert.rejects(
      replaceSqlBook(db.adapter, replacement, old.revision, safety, async () => {
        if (++steps === 4) throw new Error('terputus');
      }),
      /terputus/,
    );
    assert.deepEqual(await readBook(db.adapter), old);
    const edited = await commitBook(db.adapter, { type: 'budget-alerts' }, old.revision);
    await assert.rejects(
      replaceSqlBook(db.adapter, replacement, old.revision, safety, ok),
      /berubah/,
    );
    await assert.rejects(
      replaceSqlBook(db.adapter, replacement, edited.revision, safety, ok),
      /pengaman/,
    );
    assert.equal((await readBook(db.adapter)).revision, edited.revision);
    await replaceSqlBook(db.adapter, replacement, edited.revision, edited, ok);
    assert.equal((await readBook(db.adapter)).wallets.length, 0);
    await assert.rejects(
      commitBook(db.adapter, { type: 'schedule-run' }, edited.revision),
      /berubah/,
    );
  } finally {
    db.sqlite.close();
  }
});

test('buku kosong hasil pemulihan dapat diganti lagi dari onboarding', () => {
  const empty = { ...freshBook(), revision: 4 };
  assert.equal(requiresSafety(empty), false);
  empty.categories[0].name = 'Diubah pengguna';
  assert.equal(requiresSafety(empty), true);
});
