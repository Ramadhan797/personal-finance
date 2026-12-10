import assert from 'node:assert/strict';
import test from 'node:test';
import { freshBook } from '../src/domain/catalog.ts';
import { overview } from '../src/domain/summary.ts';
import { applyCommand } from '../src/domain/commands.ts';
import { answerInsight, requestInsight } from '../src/services/ai/insights.ts';

const now = Date.parse('2026-12-07T17:30:00Z');
function sample() {
  let book = freshBook();
  const submit = (command) => {
    book = applyCommand(book, command, book.revision, now);
  };
  for (const id of ['BCA', 'Tunai'])
    submit({
      type: 'wallet',
      edit: false,
      value: {
        id,
        name: id,
        opening: id === 'BCA' ? 1000000 : 0,
        type: 'cash',
        icon: '◈',
        color: '#123456',
      },
    });
  const expense = book.categories.find((c) => c.name === 'Makanan');
  const income = book.categories.find((c) => c.name === 'Gaji');
  for (const [id, kind, amount, time, category, target] of [
    ['before', 'expense', 10000, '2026-12-07T16:59:59Z', expense.id, null],
    ['after', 'expense', 25000, '2026-12-07T17:00:00Z', expense.id, null],
    ['salary', 'income', 1500000, '2026-12-07T17:10:00Z', income.id, null],
    ['move', 'transfer', 100000, '2026-12-07T17:20:00Z', null, 'Tunai'],
  ])
    submit({
      type: 'transaction',
      edit: false,
      value: {
        id,
        title: id,
        kind,
        amount,
        occurred_at: Date.parse(time),
        category_id: category,
        wallet_id: 'BCA',
        target_id: target,
        notes: '',
      },
    });
  book.categories = book.categories.map((c) => (c.id === expense.id ? { ...c, archived: 1 } : c));
  return book;
}
function ask(book, question) {
  return answerInsight(question, book, overview(book), now);
}
test('batas WIB, ranking arsip, filter dompet, transfer dan saldo', () => {
  const book = sample();
  const today = ask(book, 'Pengeluaran hari ini dompet BCA kategori Makanan');
  assert.match(today.context, /2026-12-08.*2026-12-08.*WIB/);
  assert.deepEqual(
    today.rows.map((r) => r.value),
    ['Rp25.000', 'Rp25.000'],
  );
  assert.equal(ask(book, 'Pengeluaran kemarin').rows[0].value, 'Rp10.000');
  assert.equal(ask(book, 'Pemasukan hari ini di BCA').rows[0].value, 'Rp1.500.000');
  assert.equal(ask(book, 'Saldo dompet Tunai').rows[0].value, 'Rp100.000');
  assert.equal(ask(book, 'Saldo').rows[0].value, 'Rp2.465.000');
  assert.equal(ask(book, 'Peringkat kategori hari ini').rows[1].label, 'Makanan');
  assert.equal(ask(book, 'Rata-rata pengeluaran bulan ini').rows[0].value, 'Rp4.375');
  const comparison = ask(book, 'Bandingkan pengeluaran bulan lalu dengan bulan ini');
  assert.equal(comparison.rows[1].value, 'Rp0');
  assert.match(comparison.rows[1].label, /2026-11-01.*2026-11-08/);
});
test('buku kosong dan pertanyaan ambigu meminta kejelasan tanpa angka rekaan', () => {
  const book = freshBook();
  assert.deepEqual(
    ask(book, 'Pengeluaran hari ini').rows.map((r) => r.value),
    ['Rp0'],
  );
  for (const q of [
    'Berapa?',
    'Pemasukan dan saldo',
    'Saldo kemarin',
    'Pengeluaran besok',
    'Pengeluaran bulan ini dompet Ajaib',
    'Pengeluaran kategori Ajaib',
    'Saran investasi',
    'Pengeluaran 2026-12-09 sampai 2026-12-01',
    'Bandingkan pengeluaran minggu ini',
  ])
    assert.deepEqual(ask(book, q).rows, [], q);
});
test('anggaran, target, pokok utang dan piutang, proyeksi jatuh tempo', () => {
  const book = sample();
  book.goals.push({ id: 'g', name: 'Liburan', target: 100000, archived: 0 });
  book.allocations.push({ goal_id: 'g', delta: 30000 });
  book.obligations.push(
    { id: 'd', kind: 'debt', title: 'Cicilan', principal: 50000, due: '2026-12-09', archived: 0 },
    {
      id: 'r',
      kind: 'receivable',
      title: 'Pinjaman',
      principal: 70000,
      due: '2026-12-09',
      archived: 0,
    },
  );
  book.payments.push({
    id: 'p',
    obligation_id: 'd',
    wallet_id: 'BCA',
    principal: 15000,
    paid: '2026-12-08',
    archived: 0,
  });
  book.budgets.push({ id: 'b', name: 'Makan', archived: 0 });
  book.budget_rules.push({
    budget_id: 'b',
    start: Date.parse('2026-12-07T17:00:00Z'),
    until: null,
    amount: 80000,
    cadence: 'day',
    days: 1,
    renew: 0,
    warnings: 0,
    category_id: null,
    wallet_id: null,
  });
  assert.match(ask(book, 'Anggaran').rows[0].value, /Rp25.000 dari Rp80.000/);
  assert.match(ask(book, 'Target tabungan').rows[0].value, /Rp30.000 dari Rp100.000/);
  assert.equal(ask(book, 'Utang').rows[0].value, 'Rp35.000');
  assert.equal(ask(book, 'Piutang').rows[0].value, 'Rp70.000');
  assert.deepEqual(ask(book, 'Tagihan besok').rows, [
    { date: '2026-12-09', label: '2026-12-09 · Cicilan (sisa pokok)', value: 'Rp35.000' },
  ]);
});
test('pembatalan permintaan dan penguncian membuang jawaban tanpa mengubah buku', async () => {
  const book = sample(),
    before = structuredClone(book);
  for (const abortSession of [false, true]) {
    const session = new AbortController(),
      request = new AbortController();
    const pending = requestInsight(
      'Saldo',
      book,
      overview(book),
      now,
      session.signal,
      request.signal,
    );
    (abortSession ? session : request).abort();
    await assert.rejects(pending, /dibatalkan/);
  }
  assert.deepEqual(book, before);
});

test('proyeksi tagihan membawa sisa pokok lintas tanggal dan menyaring hanya beban kategori', () => {
  const book = sample();
  const category = book.categories.find((c) => c.name === 'Makanan').id;
  book.obligations.push({
    id: 'loan',
    title: 'Pinjaman',
    kind: 'debt',
    principal: 500000,
    due: '2026-12-09',
    archived: 0,
    wallet_id: null,
  });
  book.schedules.push({ id: 'r', status: 'active' });
  book.schedule_rules.push({
    id: 'r1',
    schedule_id: 'r',
    title: 'Cicilan',
    kind: 'installment',
    amount: 100000,
    interest: 15000,
    fee: 5000,
    obligation_id: 'loan',
    category_id: category,
    wallet_id: 'BCA',
    frequency: 'month',
    step: 1,
    anchor: '2026-12-08',
    effective: '2026-12-08',
    cursor: 0,
  });
  assert.deepEqual(
    ask(book, 'Tagihan 7 hari ke depan').rows.map((r) => r.value),
    ['Rp120.000', 'Rp400.000'],
  );
  assert.deepEqual(
    ask(book, 'Tagihan besok').rows.map((r) => r.value),
    ['Rp400.000'],
  );
  assert.deepEqual(
    ask(book, 'Tagihan 7 hari ke depan kategori Makanan').rows.map((r) => r.value),
    ['Rp20.000'],
  );
  book.obligations[0].due = '2026-12-08';
  assert.deepEqual(
    ask(book, 'Tagihan hari ini').rows.map((r) => r.value),
    ['Rp120.000', 'Rp400.000'],
  );
});

test('cakupan ambigu atau ukuran yang tidak didukung meminta klarifikasi', () => {
  const book = sample(),
    parent = book.categories.find((c) => c.name === 'Makanan');
  book.categories.push({ ...parent, id: 'anak', parent_id: parent.id });
  for (const query of [
    'Pengeluaran kategori Makanan',
    'Saldo dompet',
    'Rata-rata pemasukan bulan ini',
  ]) {
    assert.deepEqual(ask(book, query).rows, [], query);
  }
  assert.equal(ask(book, 'Pengeluaran kategori Makanan / Makanan').rows[0].value, 'Rp0');
});

test('posisi tabungan per dompet memakai asal dana yang dialokasikan', () => {
  const book = sample();
  book.goals.push({ id: 'g', name: 'Liburan', target: 100000, wallet_id: 'BCA', archived: 0 });
  book.allocations.push(
    { goal_id: 'g', wallet_id: 'BCA', delta: 20000 },
    { goal_id: 'g', wallet_id: 'Tunai', delta: 30000 },
  );
  assert.equal(ask(book, 'Tabungan dompet BCA').rows[0].value, 'Rp20.000 dari Rp100.000');
  assert.equal(ask(book, 'Tabungan dompet Tunai').rows[0].value, 'Rp30.000 dari Rp100.000');
  assert.equal(ask(book, 'Tabungan').rows[0].value, 'Rp50.000 dari Rp100.000');
});
