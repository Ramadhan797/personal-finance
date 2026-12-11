// Pengukuran CPU lokal dengan data sintetis. Jalankan memakai Node versi proyek.
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { freshBook } from '../src/domain/catalog.ts';
import { analyze, periodRange } from '../src/domain/analytics.ts';
import { overview } from '../src/domain/summary.ts';
import { parseTransaction } from '../src/services/ai/parser.ts';
import { answerInsight } from '../src/services/ai/insights.ts';
import { calculatePlan } from '../src/services/ai/planning.ts';

const now = Date.parse('2028-02-29T05:00:00Z');
const day = 86400000;
function fixture(size) {
  const book = freshBook();
  book.wallets.push(
    { id: 'a', name: 'Bank Uji', opening: 1000000, archived: 0 },
    { id: 'b', name: 'Tunai', opening: 0, archived: 0 },
  );
  const food = book.categories.find((c) => c.name === 'Makanan').id;
  const salary = book.categories.find((c) => c.name === 'Gaji').id;
  for (let i = 0; i < size; i++) {
    const kind = ['income', 'expense', 'transfer', 'expense'][i % 4];
    book.entries.push({
      id: 'uji-' + i,
      title: 'Contoh',
      kind,
      wallet_id: 'a',
      target_id: kind === 'transfer' ? 'b' : null,
      category_id: kind === 'expense' ? food : kind === 'income' ? salary : null,
      amount: kind === 'income' ? 40000 : 10000,
      occurred_at: now - (i % 60) * day,
      archived: 0,
    });
  }
  book.goals.push({ id: 'g', name: 'Target uji', target: 1000000, due: '2028-06-30', archived: 0 });
  book.allocations.push({ goal_id: 'g', wallet_id: 'a', delta: 100000 });
  book.obligations.push({
    id: 'd',
    title: 'Pokok uji',
    kind: 'debt',
    principal: 300000,
    due: '2028-03-06',
    archived: 0,
    wallet_id: null,
  });
  book.budgets.push({ id: 'b', name: 'Pengeluaran', archived: 0 });
  book.budget_rules.push({
    budget_id: 'b',
    start: Date.parse('2028-02-01T00:00:00+07:00'),
    until: null,
    cadence: 'month',
    days: 1,
    renew: 1,
    warnings: 0,
    amount: 20000000,
    wallet_id: null,
    category_id: null,
  });
  book.schedules.push({ id: 'r', status: 'active' });
  book.schedule_rules.push({
    id: 'r1',
    schedule_id: 'r',
    kind: 'expense',
    title: 'Tagihan uji',
    amount: 1000,
    interest: 0,
    fee: 0,
    wallet_id: 'a',
    category_id: food,
    anchor: '2028-02-29',
    effective: '2028-02-29',
    frequency: 'week',
    step: 1,
    cursor: 0,
  });
  return book;
}
const scenarios = [
  { kind: 'daily', days: 7 },
  { kind: 'cash', days: 7 },
  { kind: 'bills', days: 7 },
  { kind: 'purchase', price: 50000, days: 7 },
  { kind: 'savings', goalId: 'g', until: '' },
  { kind: 'debt', debtId: 'd', monthly: 50000 },
  { kind: 'emergency', months: 3, monthlyCost: null },
];
function measure(fn) {
  for (let i = 0; i < 5; i++) fn();
  const samples = [];
  for (let i = 0; i < 31; i++) {
    const start = performance.now();
    fn();
    samples.push(performance.now() - start);
  }
  samples.sort((a, b) => a - b);
  return { median_ms: +samples[15].toFixed(3), p95_ms: +samples[29].toFixed(3) };
}
for (const count of [1000, 10000]) {
  const book = fixture(count),
    before = structuredClone(book),
    summary = overview(book);
  const context = { wallets: book.wallets, categories: book.categories, now };
  const result = {
    snapshot: measure(() => overview(book)),
    analytics: measure(() => analyze(summary.entries, periodRange('month', now))),
    parser: measure(() =>
      parseTransaction('Beli 25rb pakai Bank Uji kategori Makanan kemarin', context),
    ),
    insight: measure(() =>
      answerInsight('Pengeluaran bulan ini dompet Bank Uji kategori Makanan', book, summary, now),
    ),
    sevenPlans: measure(() => {
      for (const s of scenarios) calculatePlan(book, summary, s, now);
    }),
  };
  assert.deepEqual(book, before);
  console.log(
    JSON.stringify({
      platform: process.platform,
      arch: process.arch,
      node: process.version,
      count,
      ...result,
    }),
  );
}
