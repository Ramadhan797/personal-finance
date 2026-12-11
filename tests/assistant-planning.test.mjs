import assert from 'node:assert/strict';
import test from 'node:test';
import { freshBook } from '../src/domain/catalog.ts';
import { overview } from '../src/domain/summary.ts';
import { occurrenceId } from '../src/domain/recurrence.ts';
import { calculatePlan, requestPlan } from '../src/services/ai/planning.ts';

const now = Date.parse('2028-02-28T17:00:00Z');
const today = '2028-02-29';
function setup() {
  const book = freshBook();
  book.wallets.push(
    { id: 'a', name: 'Tunai', opening: 1000000 },
    { id: 'b', name: 'Bank', opening: 0 },
  );
  return book;
}
function entry(book, id, kind, amount, at = now) {
  book.entries.push({
    id,
    title: id,
    kind,
    amount,
    occurred_at: at,
    wallet_id: 'a',
    category_id: null,
    target_id: kind === 'transfer' ? 'b' : null,
    archived: 0,
  });
}
function schedule(book, id, kind, amount, anchor, extra = {}) {
  book.schedules.push({ id, status: 'active' });
  book.schedule_rules.push({
    id,
    schedule_id: id,
    kind,
    amount,
    interest: 0,
    fee: 0,
    frequency: 'month',
    step: 1,
    anchor,
    effective: anchor,
    ends: null,
    until: null,
    cursor: 0,
    ...extra,
  });
}
function run(book, scenario, at = now) {
  const plan = calculatePlan(book, overview(book), scenario, at);
  return Object.fromEntries(plan.rows.map(({ label, value }) => [label, value]));
}
test('dana bebas menghormati transfer, alokasi dan kekurangan tanpa pemasukan', () => {
  const book = setup();
  entry(book, 'pindah', 'transfer', 500000);
  book.allocations.push({ goal_id: 'g', wallet_id: 'a', delta: 400000 });
  schedule(book, 'sewa', 'expense', 100000, today);
  assert.equal(run(book, { kind: 'daily', days: 5 })['Batas simulasi per hari'], 'Rp100.000');
  assert.equal(
    run(book, { kind: 'purchase', days: 5, price: 600000 })['Kekurangan dana'],
    'Rp100.000',
  );
  assert.equal(run(book, { kind: 'cash', days: 5 })['Proyeksi saldo akhir'], 'Rp900.000');
  assert.equal(run(book, { kind: 'bills', days: 5 })['Kekurangan untuk tagihan'], 'Rp0');
  entry(book, 'beli', 'expense', 550000);
  assert.equal(run(book, { kind: 'bills', days: 5 })['Kekurangan untuk tagihan'], 'Rp50.000');
});
test('cicilan, sisa pokok jatuh tempo dan identitas kejadian dihitung sekali', () => {
  const book = setup();
  book.obligations.push({
    id: 'd',
    kind: 'debt',
    title: 'Utang',
    principal: 500000,
    due: '2028-03-01',
  });
  schedule(book, 'cicilan', 'installment', 100000, today, {
    obligation_id: 'd',
    interest: 15000,
    fee: 5000,
  });
  schedule(book, 'gaji', 'income', 250000, '2028-03-01');
  const c = { kind: 'cash', days: 2 };
  assert.equal(run(book, c)['Proyeksi saldo akhir'], 'Rp730.000');
  book.occurrences.push({
    id: occurrenceId('cicilan', today),
    rule_id: 'cicilan',
    schedule_id: 'cicilan',
    status: 'pending',
    due: today,
  });
  assert.equal(run(book, c)['Perkiraan pembayaran'], 'Rp520.000');
  book.occurrences[0].status = 'recorded';
  book.payments.push({
    id: 'p',
    obligation_id: 'd',
    paid: today,
    wallet_id: 'a',
    principal: 100000,
  });
  entry(book, 'bunga', 'expense', 20000);
  assert.equal(run(book, c)['Perkiraan pembayaran'], 'Rp400.000');
  assert.equal(run(book, c)['Proyeksi saldo akhir'], 'Rp730.000');
  for (const status of ['skipped', 'cancelled']) {
    book.occurrences[0].status = status;
    assert.equal(run(book, c)['Perkiraan pembayaran'], 'Rp400.000');
  }
});
test('utang lewat tempo dan tenor simulasi pokok bulat', () => {
  const book = setup();
  book.obligations.push({
    id: 'u',
    title: 'Utang',
    kind: 'debt',
    principal: 550000,
    due: '2028-02-28',
  });
  const debt = run(book, { kind: 'debt', debtId: 'u', monthly: 200000 });
  assert.equal(debt['Jumlah pembayaran'], '3');
  assert.match(debt['Jatuh tempo'], /Terlambat/);
  assert.equal(
    run(book, { kind: 'bills', days: 1 })['Termasuk yang sudah jatuh tempo'],
    'Rp550.000',
  );
});
test('batas anggaran yang tumpang tindih, pengeluaran terjadwal dan pokok', () => {
  const book = setup();
  for (const [id, amount, category_id] of [
    ['a', 100000, null],
    ['b', 80000, null],
    ['c', 1000, 'makanan'],
  ]) {
    book.budgets.push({ id, name: id, archived: 0 });
    book.budget_rules.push({
      budget_id: id,
      amount,
      category_id,
      wallet_id: null,
      start: now,
      until: null,
      cadence: 'day',
      days: 1,
      renew: 0,
      warnings: 0,
    });
  }
  book.obligations.push({ id: 'u', kind: 'debt', principal: 40000, due: today });
  schedule(book, 'listrik', 'expense', 20000, today);
  assert.equal(run(book, { kind: 'daily', days: 1 })['Batas simulasi per hari'], 'Rp60.000');
});
test('target tabungan, batas WIB, tahun kabisat dan tanggal pengganti', () => {
  const book = setup();
  book.goals.push({ id: 'g', name: 'Buku', target: 100001, due: '2028-03-01' });
  book.allocations.push({ goal_id: 'g', wallet_id: 'a', delta: 40000 });
  const s = { kind: 'savings', goalId: 'g', until: '' };
  assert.equal(run(book, s)['Setoran simulasi per hari'], 'Rp30.001');
  assert.equal(run(book, s, now - 1)['Setoran simulasi per hari'], 'Rp20.001');
  assert.throws(() => run(book, { ...s, until: '2027-02-29' }), /tanggal/);
  assert.throws(() => run(book, { ...s, until: '2028-02-28' }), /tanggal/);
  schedule(book, 'tagihan', 'expense', 10000, '2028-03-01');
  assert.equal(run(book, { kind: 'cash', days: 1 })['Perkiraan pembayaran'], 'Rp0');
  assert.equal(run(book, { kind: 'cash', days: 2 })['Perkiraan pembayaran'], 'Rp10.000');
});
test('dana darurat memakai dasar eksplisit atau bulan penuh sebelumnya', () => {
  const book = setup(),
    s = { kind: 'emergency', months: 3, monthlyCost: null };
  assert.throws(() => run(book, s), /biaya hidup/);
  entry(book, 'januari', 'expense', 400000, Date.parse('2028-01-31T16:59:59Z'));
  entry(book, 'februari', 'expense', 100000, Date.parse('2028-01-31T17:00:00Z'));
  assert.equal(run(book, s)['Target dana darurat'], 'Rp1.200.000');
  assert.equal(run(book, { ...s, monthlyCost: 100000 })['Target dana darurat'], 'Rp300.000');
  assert.throws(() => run(book, { ...s, monthlyCost: Number.MAX_SAFE_INTEGER }), /aman/);
});
test('data belum cukup, antrean tertunda dan nominal tidak sah tidak menghasilkan kesimpulan', () => {
  const book = setup(),
    s = { kind: 'cash', days: 1 };
  assert.throws(() => run(freshBook(), s), /dompet/);
  assert.throws(() => run(book, { ...s, days: 0 }), /horizon/);
  assert.throws(() => run(book, { kind: 'purchase', days: 1, price: 1.5 }), /harga/);
  schedule(book, 'lama', 'expense', 1000, '2028-01-01');
  assert.throws(() => run(book, s), /antrean/);
  book.schedule_rules[0].cursor = 2;
  book.occurrences.push({
    id: occurrenceId('lama', '2028-01-01'),
    rule_id: 'lama',
    due: '2028-01-01',
    status: 'review',
  });
  assert.throws(() => run(book, s), /ditinjau/);
  book.occurrences[0].status = 'pending';
  assert.equal(run(book, s)['Termasuk yang sudah jatuh tempo'], 'Rp1.000');
});
test('kunci sesi, pembatalan permintaan dan pembacaan tidak mengubah snapshot', async () => {
  const book = setup(),
    before = structuredClone(book);
  for (const lock of [true, false]) {
    const session = new AbortController(),
      job = new AbortController();
    const task = requestPlan(
      book,
      overview(book),
      { kind: 'daily', days: 7 },
      now,
      session.signal,
      job.signal,
    );
    (lock ? session : job).abort();
    await assert.rejects(task, /dibatalkan/);
  }
  run(book, { kind: 'daily', days: 7 });
  assert.deepEqual(book, before);
});

test('proyeksi akhir valid saat arus masuk menutup pembayaran besar', () => {
  const book = setup();
  entry(book, 'defisit', 'expense', 1000002);
  schedule(book, 'masuk', 'income', Number.MAX_SAFE_INTEGER, today);
  schedule(book, 'keluar', 'expense', Number.MAX_SAFE_INTEGER, today);
  assert.equal(run(book, { kind: 'cash', days: 1 })['Proyeksi saldo akhir'], '−Rp2');
});

test('simulasi menerima entri hingga milidetik terakhir hari WIB', () => {
  const book = setup(),
    scenario = { kind: 'cash', days: 1 };
  const tomorrow = Date.parse('2028-02-29T17:00:00Z');
  entry(book, 'hari-ini', 'expense', 100, tomorrow - 1);
  assert.equal(run(book, scenario)['Saldo dompet tercatat'], 'Rp999.900');
  entry(book, 'besok', 'income', 100, tomorrow);
  assert.throws(() => run(book, scenario), /bertanggal mendatang/);
});
