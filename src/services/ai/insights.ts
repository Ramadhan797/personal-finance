import { analyze, DAY, periodRange, type Range } from '../../domain/analytics.ts';
import { categoryScope, currentPeriod, performance } from '../../domain/budgets.ts';
import { nameKey } from '../../domain/catalog.ts';
import { calendar, monthStart } from '../../domain/financialCalendar.ts';
import { outstanding } from '../../domain/obligations.ts';
import { goalStats } from '../../domain/savings.ts';
import { totalAmount } from '../../domain/scheduleView.ts';
import type { overview } from '../../domain/summary.ts';
import type { Book } from '../../types/finance.ts';
import { dateKey, parseJakarta } from '../../utils/jakarta.ts';
import { formatRupiah as rp } from '../../utils/rupiah.ts';

export type Insight = {
  title: string;
  context: string;
  source: string;
  rows: { label: string; value: string }[];
};
type Snapshot = Readonly<Book>;
const ranges = [
  ['hari ini', 'today'],
  ['minggu ini', 'week'],
  ['bulan ini', 'month'],
  ['bulan lalu', 'last'],
  ['tahun ini', 'year'],
  ['kemarin', 'yesterday'],
  ['besok', 'tomorrow'],
  ['7 hari ke depan', 'next7'],
] as const;
const topics = [
  ['bills', /\b(?:tagihan|jatuh tempo)\b/u],
  ['budget', /\banggaran\b/u],
  ['savings', /\b(?:tabungan|target menabung)\b/u],
  ['debt', /\butang\b/u],
  ['receivable', /\bpiutang\b/u],
  ['balance', /\bsaldo\b/u],
  ['income', /\b(?:pemasukan|pendapatan)\b/u],
  ['expense', /\b(?:pengeluaran|belanja|peringkat)\b/u],
] as const;

const periodLabel = (range: Range) =>
  dateKey(range.start) + ' – ' + dateKey(range.end - 1) + ' WIB';
const row = (label: string, value: number) => ({ label, value: rp(value) });
const clarify = (title: string): Insight => ({ title, context: '', source: '', rows: [] });

function resolveFilter<T extends { id: string; name: string }>(
  query: string,
  marker: string,
  options: readonly T[],
) {
  const parts = [
    ...query.matchAll(
      new RegExp('\\b' + marker + '\\s+(.+?)(?=\\s+(?:kategori|dompet)\\s+|$)', 'gu'),
    ),
  ];
  if (!parts.length) return undefined;
  if (parts.length !== 1) return null;
  const name = parts[0][1].trim().replace(/^"(.+)"$/u, '$1');
  const exact = options.filter((option) => nameKey(option.name) === name);
  return exact.length === 1 ? exact[0] : null;
}

function scheduled(book: Snapshot, range: Range, wallet?: string, category?: Set<string>) {
  const from = dateKey(range.start),
    through = dateKey(range.end - 1);
  const rows: { date: string; label: string; value: string }[] = [];
  const active = new Set(book.schedules.filter((s) => s.status === 'active').map((s) => s.id));
  for (let month = monthStart(from); month <= through; month = monthStart(month, 1)) {
    const { items, obligations } = calendar(book, month);
    for (const { due, rule, event } of items) {
      const debt = rule.obligation_id && book.obligations.find((o) => o.id === rule.obligation_id);
      if (
        due < from ||
        due > through ||
        !active.has(rule.schedule_id) ||
        (rule.kind !== 'expense' &&
          !(debt && debt.kind === 'debt' && !debt.archived && outstanding(book, debt) > 0)) ||
        (wallet && rule.wallet_id !== wallet) ||
        (category && (!rule.category_id || !category.has(rule.category_id))) ||
        (event && event.status !== 'pending' && event.status !== 'review')
      )
        continue;
      rows.push({ date: due, label: due + ' · ' + rule.title, value: rp(totalAmount(rule)) });
    }
    for (const debt of obligations) {
      if (
        debt.kind === 'debt' &&
        debt.due &&
        debt.due >= from &&
        debt.due <= through &&
        (!wallet || debt.wallet_id === wallet) &&
        !category
      )
        rows.push({
          date: debt.due,
          label: debt.due + ' · ' + debt.title + ' (sisa pokok)',
          value: rp(outstanding(book, debt)),
        });
    }
  }
  return rows.sort((a, b) => a.date.localeCompare(b.date));
}

export function answerInsight(
  question: string,
  book: Snapshot,
  summary: ReturnType<typeof overview>,
  now: number,
): Insight {
  if (question.length > 256 || !question.trim())
    return clarify('Tulis pertanyaan keuangan dalam satu kalimat.');
  const input = nameKey(question).replace(/[?!]$/u, '');
  if (
    /\b(?:saran|sarankan|rekomendasi|prediksi|investasi|sebaiknya|haruskah|hapus|simpan|buat|tambah)\b/u.test(
      input,
    )
  )
    return clarify('Ajukan pertanyaan tentang catatan keuangan atau jadwal yang sudah ada.');

  const selectedRanges = ranges.filter(([label]) => input.includes(label));
  const dates = input.match(/\b\d{4}-\d{2}-\d{2}\b/gu) ?? [];
  const rangeText = /\b(?:dari )?(\d{4}-\d{2}-\d{2}) (?:sampai|hingga) (\d{4}-\d{2}-\d{2})\b/u;
  const dateSpan = rangeText.exec(input);
  const [periodName, period] = selectedRanges[0] ?? [];
  const comparison = /\b(?:bandingkan|perbandingan|dibanding)\b/u.test(input);
  const remaining = selectedRanges.reduce(
    (query, [label]) => query.replaceAll(label, ' '),
    input.replace(rangeText, ' '),
  );
  const topicText = remaining.split(/\b(?:dompet|kategori)\s+/u)[0].trim();
  const wanted = topics.filter(
    ([key, matcher]) =>
      matcher.test(topicText) ||
      (key === 'expense' && /^kategori (?:terbesar|terbanyak|tertinggi)\b/u.test(remaining)),
  );
  if (wanted.length !== 1)
    return clarify(
      'Pilih satu topik seperti pemasukan, pengeluaran, saldo, anggaran, tabungan, utang, piutang, atau tagihan.',
    );
  const [topic] = wanted[0];
  if (
    /\b(?:minggu lalu|tahun lalu|minggu depan|bulan depan|tahun depan|per jam|per tahun|tanggal|berapa hari|\d+ hari)\b/u.test(
      remaining,
    ) ||
    (dates.length && (!dateSpan || dates.length !== 2)) ||
    (dateSpan && selectedRanges.length) ||
    (selectedRanges.length > 1 &&
      !(
        comparison &&
        selectedRanges.length === 2 &&
        selectedRanges.some((r) => r[1] === 'month') &&
        selectedRanges.some((r) => r[1] === 'last')
      ))
  )
    return clarify(
      'Sebutkan satu periode WIB, misalnya bulan ini atau 2026-12-01 sampai 2026-12-07.',
    );

  const filters = remaining
    .replace(/\bkategori (?:terbesar|terbanyak|tertinggi)\b|\bperingkat kategori\b/gu, 'peringkat')
    .replace(/\bdi (?!dompet\b|kategori\b)(?=\S)/u, 'dompet ');
  const wallet = resolveFilter(filters, 'dompet', book.wallets);
  const categoryOptions = book.categories.map((c) => {
    const parent = book.categories.find((p) => p.id === c.parent_id);
    return { ...c, name: parent ? parent.name + ' / ' + c.name : c.name };
  });
  const category =
    resolveFilter(filters, 'kategori', book.categories) ??
    resolveFilter(filters, 'kategori', categoryOptions);
  const ranking = /\b(?:peringkat|terbesar|terbanyak|tertinggi)\b/u.test(input);
  if (
    wallet === null ||
    category === null ||
    (category === undefined && /\bkategori\s+/u.test(remaining) && !ranking)
  )
    return clarify(
      'Sebutkan nama dompet atau kategori yang cocok. Untuk subkategori, gunakan nama induk / nama subkategori.',
    );

  const base = periodRange('today', now)!;
  const effective = comparison && selectedRanges.length > 1 ? 'month' : period;
  const forward =
    topic === 'bills' && effective === 'month'
      ? { start: base.start, end: parseJakarta(monthStart(dateKey(now), 1) + ' 00:00')! }
      : topic === 'bills' && effective === 'week'
        ? { start: base.start, end: periodRange('week', now)!.start + 7 * DAY }
        : null;
  const range =
    forward ??
    (dateSpan
      ? periodRange('custom', now, dateSpan[1], dateSpan[2])
      : effective === 'yesterday'
        ? { start: base.start - DAY, end: base.start }
        : effective === 'tomorrow'
          ? { start: base.end, end: base.end + DAY }
          : effective === 'next7' || (!effective && topic === 'bills')
            ? { start: base.start, end: base.start + 7 * DAY }
            : periodRange(effective ?? 'month', now));
  if (!range) return clarify('Rentang tanggal tidak valid. Periksa tanggal awal dan akhir.');
  const current = ['balance', 'savings', 'debt', 'receivable', 'budget'].includes(topic);
  if (
    (current && (periodName || dateSpan) && !(topic === 'budget' && effective === 'month')) ||
    (category && current && topic !== 'budget')
  )
    return clarify(
      'Topik ini menampilkan posisi terkini atau periode anggarannya sendiri. Ajukan pertanyaan tanpa filter tanggal atau kategori yang tidak berlaku.',
    );
  if (comparison && (topic !== 'expense' || dateSpan || (effective && effective !== 'month')))
    return clarify('Coba “Bandingkan pengeluaran bulan ini dengan bulan lalu”.');
  if (
    (effective === 'tomorrow' || effective === 'next7' || range.end > base.end) &&
    topic !== 'bills'
  )
    return clarify(
      'Gunakan periode sampai hari ini untuk aktivitas tercatat. Jadwal mendatang tersedia pada pertanyaan tagihan.',
    );

  const scope = [wallet && 'Dompet ' + wallet.name, category && 'Kategori ' + category.name]
    .filter(Boolean)
    .join(' · ');
  const context =
    (current ? 'Per ' + dateKey(now) + ' WIB' : periodLabel(range)) + (scope ? ' · ' + scope : '');
  const ids = category ? categoryScope(book, category.id) : undefined;
  if (topic === 'bills') {
    if (
      range.start < base.start ||
      range.end - range.start > 92 * DAY ||
      range.start > base.start + 365 * DAY
    )
      return clarify(
        'Untuk tagihan mendatang, gunakan rentang mulai hari ini hingga maksimal 92 hari.',
      );
    return {
      title: 'Proyeksi tagihan',
      context,
      source: 'Jadwal aktif dan jatuh tempo pokok utang yang belum tercatat sebagai pembayaran.',
      rows: scheduled(book, range, wallet?.id, ids),
    };
  }
  if (topic === 'balance')
    return {
      title: 'Saldo dompet saat ini',
      context,
      source: 'Saldo awal, transaksi tercatat, dan mutasi pokok yang terhubung.',
      rows: [
        row(
          wallet?.name ?? 'Semua dompet',
          wallet ? (summary.balances.get(wallet.id) ?? 0) : summary.balance,
        ),
      ],
    };
  if (topic === 'budget')
    return {
      title: 'Anggaran berjalan',
      context,
      source: 'Aturan anggaran aktif dan pengeluaran tercatat dalam periode masing-masing.',
      rows: book.budgets.flatMap((b) => {
        const p = !b.archived && currentPeriod(book, b.id, now);
        if (
          !p ||
          (wallet && p.rule.wallet_id !== wallet.id) ||
          (ids && (!p.rule.category_id || !ids.has(p.rule.category_id)))
        )
          return [];
        const { used, amount, remaining: available } = performance(book, p, now);
        return [
          {
            label: b.name + ' · ' + periodLabel(p),
            value: rp(used) + ' dari ' + rp(amount) + ' · Sisa ' + rp(available),
          },
        ];
      }),
    };
  if (topic === 'savings')
    return {
      title: 'Target tabungan',
      context,
      source: 'Progres dari alokasi tercatat pada target aktif.',
      rows: book.goals
        .filter((g) => !g.archived && (!wallet || g.wallet_id === wallet.id))
        .map((g) => ({
          label: g.name,
          value: rp(goalStats(book, g, now).saved) + ' dari ' + rp(g.target),
        })),
    };
  if (topic === 'debt' || topic === 'receivable')
    return {
      title: topic === 'debt' ? 'Sisa pokok utang' : 'Sisa pokok piutang',
      context,
      source: 'Pokok awal dikurangi pelunasan tercatat. Filter dompet memakai dompet kewajiban.',
      rows: book.obligations
        .filter((o) => o.kind === topic && !o.archived && (!wallet || o.wallet_id === wallet.id))
        .map((o) => row(o.title, outstanding(book, o))),
    };

  const actual = analyze(
    ids ? summary.entries.filter((e) => ids.has(e.categoryId)) : summary.entries,
    range,
    wallet?.id,
  );
  const source = 'Buku transaksi · pemasukan dan pengeluaran tercatat.';
  if (comparison) {
    const {
      current: recent,
      previous,
      currentStart,
      previousStart,
      previousEnd,
    } = actual.comparison;
    return {
      title: 'Perbandingan pengeluaran',
      context,
      source,
      rows: [
        row(periodLabel({ start: currentStart, end: range.end }), recent.expense),
        row(periodLabel({ start: previousStart, end: previousEnd }), previous.expense),
        row('Selisih', recent.expense - previous.expense),
      ],
    };
  }
  if (topic === 'income')
    return {
      title: 'Pemasukan tercatat',
      context,
      source,
      rows: [row('Total pemasukan', actual.income)],
    };
  const daily = /\b(?:rata-rata|rata rata|per hari|harian)\b/u.test(input);
  return {
    title: ranking ? 'Peringkat kategori' : 'Pengeluaran tercatat',
    context,
    source: daily ? source + ' Rata-rata memakai semua hari kalender dalam periode.' : source,
    rows: [
      row(
        daily ? 'Rata-rata per hari' : 'Total pengeluaran',
        daily ? actual.daily : actual.expense,
      ),
      ...actual.categories.slice(0, 5).map((c) => row(c.name, c.amount)),
    ],
  };
}

export async function requestInsight(
  question: string,
  book: Snapshot,
  summary: ReturnType<typeof overview>,
  now: number,
  session: AbortSignal,
  request: AbortSignal,
) {
  const active = () => {
    if (session.aborted || request.aborted) throw new Error('Permintaan dibatalkan.');
  };
  active();
  // Serahkan satu giliran ke UI agar pembatalan dapat diterima sebelum menghitung.
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
  active();
  const answer = answerInsight(question, book, summary, now);
  active();
  return answer;
}
