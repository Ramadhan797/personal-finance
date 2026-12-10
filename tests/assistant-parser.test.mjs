import assert from 'node:assert/strict';
import test from 'node:test';
import { parseTransaction } from '../src/services/ai/parser.ts';
import { createAssistant } from '../src/services/ai/provider.ts';

const ctx = {
  now: Date.parse('2026-12-07T17:30:00Z'),
  wallets: [
    { id: 'w1', name: 'BCA', archived: 0 },
    { id: 'w2', name: 'Go Pay', archived: 0 },
    { id: 'old', name: 'BCA Lama', archived: 1 },
  ],
  categories: [
    { id: 'c1', name: 'Kuliner', kind: 'expense', archived: 0, parent_id: null },
    { id: 'c2', name: 'Kopi Susu', kind: 'expense', archived: 0, parent_id: 'c1' },
    { id: 'c3', name: 'Jasa Desain', kind: 'income', archived: 0, parent_id: null },
  ],
};
const parse = (text, context = ctx) => parseTransaction(text, context).draft;

test('nominal gaul Indonesia tetap integer aman', () => {
  for (const [token, amount] of [
    ['25rb', 25000],
    ['25 ribu', 25000],
    ['25K', 25000],
    ['2jt', 2000000],
    ['1,5 juta', 1500000],
    ['Rp25.000', 25000],
    ['0,001 rb', 1],
  ]) {
    assert.equal(parse('Jajan ' + token).amount, amount, token);
  }
});
test('kata gaul, kategori dinamis, subkategori dan dompet eksplisit', () => {
  const coffee = parse('Jajan 25rb pakai Go Pay subkategori Kuliner/Kopi Susu kemarin');
  assert.deepEqual(
    [coffee.kind, coffee.amount, coffee.walletId, coffee.categoryId, coffee.date],
    ['expense', 25000, 'w2', 'c2', '2026-12-07'],
  );
  const income = parse('Dapet 1,5 jt masuk ke BCA kategori Jasa Desain');
  assert.deepEqual(
    [income.kind, income.amount, income.walletId, income.categoryId],
    ['income', 1500000, 'w1', 'c3'],
  );
  assert.equal(parse('Beli Kopi Susu 25rb').categoryId, 'c2');
  assert.equal(
    parse('Jajan 25rb subkategori Kopi Susu', {
      ...ctx,
      categories: ctx.categories.map((c) => ({ ...c, archived: Number(c.id === 'c1') })),
    }).categoryId,
    null,
  );
  assert.equal(parse('Jajan 25rb pakai BCA Lama').walletId, null);
  assert.equal(parse('Jajan 25rb pakai BCA Baru').walletId, null);
  assert.equal(
    parse('Beli 25rb kategori Kopi Susu', {
      ...ctx,
      categories: [...ctx.categories, { ...ctx.categories[1], id: 'dupe' }],
    }).categoryId,
    null,
  );
});
test('transfer hanya menunjuk dompet berbeda yang disebut', () => {
  const transfer = parse('TF 100k dari BCA ke Go Pay hari ini');
  assert.deepEqual(
    [transfer.kind, transfer.amount, transfer.walletId, transfer.targetWalletId, transfer.date],
    ['transfer', 100000, 'w1', 'w2', '2026-12-08'],
  );
  const same = parse('Transfer 5rb dari BCA ke BCA');
  assert.deepEqual([same.walletId, same.targetWalletId], [null, null]);
  assert.equal(parse('Transfer 5rb dari BCA ke dompet rekaan').targetWalletId, null);
});
test('tanggal WIB eksplisit, relatif, invalid dan ganda', () => {
  for (const [token, date] of [
    ['2026-12-01', '2026-12-01'],
    ['01/12/2026', '2026-12-01'],
    ['1 Desember 2026', '2026-12-01'],
    ['2 hari lalu', '2026-12-06'],
    ['besok', '2026-12-09'],
    ['31/02/2026', null],
    ['kemarin atau hari ini', null],
  ]) {
    assert.equal(parse('Bayar 25rb ' + token).date, date, token);
  }
});
test('negasi, rencana, kurs asing, rentang, nominal majemuk dan pecahan rupiah', () => {
  for (const text of [
    'Nggak jadi beli 25rb',
    'Mau beli 25k',
    'Kalau beli 1,5 juta',
    'Beli Rp25.000 dan 50rb',
    'Bayar 20-30rb',
    'Bayar USD 50',
    'Bayar RM 50',
    'Bayar 10 cents',
    'Bayar ,5 juta',
    'Bayar .500',
    'Tak jadi beli 25k',
    'Nggk jadi beli 25rb',
    'Bayar $50',
    'Bayar 1.5 juta',
    'Bayar 0,0001 rb',
    'Bayar 0jt',
    'Bayar - Rp25.000',
    'Bayar 25 rb sekitar',
    'Bayar 9007199254740992',
    'Bayar tanggal 5',
    'Bayar 2x 25rb',
    'Bayar ١٢ dan 34',
  ])
    assert.equal(parse(text).amount, null, text);
  assert.equal(parse('Belum transfer 100k dari BCA ke Go Pay').walletId, null);
});
test('AI harus memakai bukti nominal slang dan ID dari konteks, serta menghormati pembatalan', async () => {
  const session = new AbortController();
  const input = 'TF 100k dari BCA ke Go Pay kemarin';
  const ai = { title: 'TF', amountText: '100k', kind: 'transfer' };
  for (const [output, source] of [
    [ai, 'apple-foundation-models'],
    [{ ...ai, amountText: 'Rp100.000' }, 'rules'],
    [{ ...ai, targetWalletId: 'asing' }, 'rules'],
  ]) {
    const p = createAssistant(
      async () => 'capable',
      session.signal,
      () => true,
      async () => output,
    );
    const suggestion = await p.suggestTransaction(input, undefined, ctx);
    assert.deepEqual(
      [
        suggestion.source,
        suggestion.walletId,
        suggestion.targetWalletId,
        suggestion.date,
        suggestion.requiresConfirmation,
      ],
      [source, 'w1', 'w2', '2026-12-07', true],
    );
  }
  const p = createAssistant(
    async () => 'capable',
    session.signal,
    () => true,
    async () => ai,
  );
  const pending = p.suggestTransaction(input, undefined, ctx);
  session.abort();
  await assert.rejects(pending, /berakhir/);
});
