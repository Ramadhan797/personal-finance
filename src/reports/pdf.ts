import type { PDFFont } from 'pdf-lib';
import * as bundled from 'pdf-lib/dist/pdf-lib.min.js';
import fontkit from '@pdf-lib/fontkit';
import type { pdfModel } from './pdfModel.ts';
import { formatRupiah } from '../utils/rupiah.ts';

// Bundel UMD membawa helper TypeScript sendiri untuk Metro dan Hermes.
const { PDFDocument, PageSizes, rgb } = bundled.default ?? bundled;
const [width, height] = PageSizes.A4;
const margin = 40;
const inner = width - margin * 2;
const line = 12;
const ink = rgb(0.1, 0.16, 0.22);
const muted = rgb(0.33, 0.39, 0.44);
const pale = rgb(0.92, 0.95, 0.95);
const white = rgb(1, 1, 1);

function wrap(value: string, font: PDFFont, glyphs: Set<number>, size: number, max: number) {
  const text = Array.from(value.normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu, ' '), (char) =>
    glyphs.has(char.codePointAt(0)!) ? char : '?',
  ).join('');
  const lines = [];
  let current = '';
  for (const word of text.trim().split(/\s+/u)) {
    const candidate = current ? current + ' ' + word : word;
    if (font.widthOfTextAtSize(candidate, size) <= max) {
      current = candidate;
      continue;
    }
    if (current) lines.push(current);
    current = '';
    for (const char of word) {
      if (current && font.widthOfTextAtSize(current + char, size) > max) {
        lines.push(current);
        current = '';
      }
      current += char;
    }
  }
  return [...lines, current];
}

export async function renderPdf(
  model: ReturnType<typeof pdfModel>,
  ttf: Uint8Array,
  signal: AbortSignal,
): Promise<string> {
  if (signal.aborted) throw new Error('Ekspor dibatalkan.');
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(ttf, { subset: true });
  const glyphs = new Set(font.getCharacterSet());
  pdf.setTitle('Laporan Keuangan');
  pdf.setLanguage('id-ID');
  let page = pdf.addPage(PageSizes.A4);
  let y = height - margin;
  function write(text: string, x: number, size: number, color = ink) {
    page.drawText(text, { x, y: y - size, size, color, font });
  }
  function heading(text: string, size: number, color = ink) {
    write(text, margin, size, color);
    y -= size + 10;
  }
  async function nextPage() {
    await new Promise((resolve) => setTimeout(resolve, 0));
    if (signal.aborted) throw new Error('Ekspor dibatalkan.');
    page = pdf.addPage(PageSizes.A4);
    y = height - margin;
    heading('Laporan Keuangan', 14);
  }
  heading('Laporan Keuangan', 29);
  heading('Periode ' + model.period, 12, muted);
  heading('Dibuat ' + model.generated, 10, muted);
  for (const value of ['Dompet · ' + model.wallet, 'Kategori · ' + model.category]) {
    for (const text of wrap(value, font, glyphs, 10, inner)) {
      if (y < 65) await nextPage();
      write(text, margin, 10, muted);
      y -= 14;
    }
  }
  for (const { title, weights, rows } of model.sections) {
    const widths = weights.map((weight) => (inner * weight) / weights.reduce((a, b) => a + b, 0));
    const cells = (row: (string | number)[]) =>
      row.map((value, i) =>
        wrap(
          typeof value === 'number' ? formatRupiah(value) : value,
          font,
          glyphs,
          9,
          widths[i] - 12,
        ),
      );
    const header = cells(rows[0]);
    function draw(columns: string[][], start: number, count: number, shade: boolean) {
      const rowHeight = count * line + 8;
      page.drawRectangle({
        x: margin,
        y: y - rowHeight,
        width: inner,
        height: rowHeight,
        color: shade ? pale : white,
      });
      let x = margin + 6;
      columns.forEach((values, i) => {
        values.slice(start, start + count).forEach((text, j) => {
          page.drawText(text, { x, y: y - 13 - j * line, size: 9, font, color: ink });
        });
        x += widths[i];
      });
      y -= rowHeight;
    }
    const headerLines = Math.max(...header.map((col) => col.length));
    async function startSection(continued: boolean) {
      if (continued || y < 125 + headerLines * line) await nextPage();
      y -= 12;
      heading(title + (continued ? ' (lanjutan)' : ''), 13);
      draw(header, 0, headerLines, true);
    }
    await startSection(false);
    if (rows.length === 1) heading('Belum ada data untuk bagian ini.', 9, muted);
    for (let i = 1; i < rows.length; i++) {
      const columns = cells(rows[i]);
      const total = Math.max(...columns.map((col) => col.length));
      for (let start = 0; start < total; ) {
        if (y < 83) await startSection(true);
        const count = Math.min(total - start, Math.floor((y - 65) / line));
        draw(columns, start, count, i % 2 === 0);
        start += count;
      }
    }
  }
  const pages = pdf.getPages();
  pages.forEach((sheet, i) => {
    sheet.drawLine({ start: { x: margin, y: 49 }, end: { x: width - margin, y: 49 }, color: pale });
    sheet.drawText('Halaman ' + (i + 1) + ' / ' + pages.length, {
      x: margin,
      y: 33,
      size: 9,
      color: muted,
      font,
    });
  });
  if (signal.aborted) throw new Error('Ekspor dibatalkan.');
  return pdf.saveAsBase64();
}
