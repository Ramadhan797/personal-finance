import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { PDFDocument, PageSizes } from 'pdf-lib';
import { periodRange } from '../src/domain/analytics.ts';
import { freshBook } from '../src/domain/catalog.ts';
import { pdfModel } from '../src/reports/pdfModel.ts';
import { renderPdf } from '../src/reports/pdf.ts';

const now = Date.parse('2026-12-08T02:00:00Z');
const range = periodRange('today', now);
const font = await readFile(
  new URL(
    '../node_modules/@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf',
    import.meta.url,
  ),
);

function sample() {
  const book = freshBook();
  const category = book.categories.find((c) => c.name === 'Makanan');
  book.wallets = [
    { id: 'a', name: 'Dompet A', opening: 100000, archived: 0 },
    { id: 'b', name: 'Dompet B', opening: 0, archived: 0 },
  ];
  book.entries = [
    { kind: 'income', amount: 50000, occurred_at: now },
    { kind: 'expense', amount: 25000, occurred_at: range.start },
    { kind: 'expense', amount: 10000, occurred_at: range.start - 1 },
    { kind: 'transfer', amount: 10000, occurred_at: now, target_id: 'b' },
  ].map((entry, i) => ({
    id: String(i),
    title: 'Café / résumé',
    wallet_id: 'a',
    category_id: entry.kind === 'expense' ? category.id : null,
    target_id: null,
    ...entry,
  }));
  return { book, category };
}
test('aktivitas WIB, komposisi, filter, transfer dan saldo posisi memakai buku yang sama', () => {
  const { book, category } = sample();
  const all = pdfModel(book, range, now, 'a', '', true);
  assert.deepEqual(
    all.sections[0].rows.slice(1).map((row) => row[1]),
    [50000, 25000, 25000],
  );
  assert.deepEqual(all.sections[1].rows[1], ['Makanan', 25000, '100%']);
  assert.deepEqual(all.sections[2].rows[1], ['Dompet A', 'Aktif', 105000]);
  assert.equal(all.sections.at(-1).rows.length, 4);
  const filtered = pdfModel(book, range, now, 'a', category.id, false);
  assert.deepEqual(
    filtered.sections[0].rows.slice(1).map((row) => row[1]),
    [0, 25000, -25000],
  );
  assert.equal(filtered.sections.at(-1).title, 'Proyeksi · kejadian berikutnya per jadwal');
});
test('PDF A4 valid untuk buku kosong dan tabel dengan teks Unicode panjang', async () => {
  const signal = new AbortController().signal;
  const empty = pdfModel(freshBook(), range, now, '', '', false);
  const pdf = await PDFDocument.load(await renderPdf(empty, font, signal));
  assert.equal(pdf.getTitle(), 'Laporan Keuangan');
  assert.deepEqual(pdf.getPage(0).getSize(), { width: PageSizes.A4[0], height: PageSizes.A4[1] });
  const { book } = sample();
  book.entries = Array.from({ length: 100 }, (_, i) => ({
    ...book.entries[i % 3],
    id: String(i),
    title: 'Économie 多 😀 ' + 'café '.repeat(i === 0 ? 700 : 10),
  }));
  const bytes = await renderPdf(pdfModel(book, range, now, '', '', true), font, signal);
  assert.ok((await PDFDocument.load(bytes)).getPageCount() > 3);
});
test('pembatalan menghentikan render pada batas halaman', async () => {
  const controller = new AbortController();
  const { book } = sample();
  book.entries[0].title = 'Panjang '.repeat(3000);
  const pending = renderPdf(pdfModel(book, range, now, '', '', true), font, controller.signal);
  setTimeout(() => controller.abort(), 0);
  await assert.rejects(pending, /dibatalkan/);
});
