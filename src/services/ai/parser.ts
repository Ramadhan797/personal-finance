import { availableCategory, nameKey } from '../../domain/catalog.ts';
import type { Book } from '../../types/finance.ts';
import { dateKey, parseJakarta } from '../../utils/jakarta.ts';
import { parseInformalRupiah } from '../../utils/rupiah.ts';

export type SuggestionContext = {
  readonly wallets: readonly Readonly<Pick<Book['wallets'][number], 'id' | 'name' | 'archived'>>[];
  readonly categories: readonly Readonly<
    Pick<Book['categories'][number], 'id' | 'name' | 'kind' | 'archived' | 'parent_id'>
  >[];
  readonly now?: number;
};
const dayMs = 86_400_000;
const months =
  'januari februari maret april mei juni juli agustus september oktober november desember'.split(
    ' ',
  );
const pad = (value: string | number) => String(value).padStart(2, '0');
const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function extractDate(text: string, now: number) {
  const pattern = new RegExp(
    '\\b(?:\\d{4}-\\d{1,2}-\\d{1,2}|\\d{1,2}/\\d{1,2}(?:/\\d{2,4})?|\\d{1,2} (?:' +
      months.join('|') +
      ')(?: \\d{2,4})?|hari ini|kemarin lusa|kemarin|besok lusa|besok|lusa|\\d{1,3} hari (?:yang )?lalu|tanggal \\d{1,2})\\b',
    'giu',
  );
  const mentions = [...text.matchAll(pattern)];
  const remaining = text.replace(pattern, ' ');
  if (mentions.length !== 1) return { date: null, remaining };
  const token = mentions[0][0].toLowerCase();
  if (token.startsWith('tanggal ')) return { date: null, remaining };
  const today = dateKey(now);
  const relative: Record<string, number> = {
    'hari ini': 0,
    kemarin: -1,
    'kemarin lusa': -2,
    besok: 1,
    lusa: 2,
    'besok lusa': 2,
  };
  const count = /^(\d+) hari/.exec(token);
  if (Object.hasOwn(relative, token) || count) {
    const offset = count ? -Number(count[1]) : relative[token];
    return { date: dateKey(parseJakarta(today + ' 00:00')! + offset * dayMs), remaining };
  }
  const parts = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/.exec(token);
  const words = /^(\d+) ([a-z]+)(?: (\d{4}))?$/.exec(token);
  const date = parts
    ? (parts[3] ?? today.slice(0, 4)) + '-' + pad(parts[2]) + '-' + pad(parts[1])
    : words
      ? (words[3] ?? today.slice(0, 4)) +
        '-' +
        pad(months.indexOf(words[2]) + 1) +
        '-' +
        pad(words[1])
      : token;
  return { date: parseJakarta(date + ' 00:00') === null ? null : date, remaining };
}

type Alias = { id: string; name: string; inactive?: boolean };
function findNames(text: string, aliases: Alias[], marker: string, allowWhole = false) {
  const names = [...new Set(aliases.map((x) => x.name).filter(Boolean))].sort(
    (a, b) => b.length - a.length,
  );
  if (!names.length) return { id: null, remaining: text };
  const pattern = new RegExp(
    '(?:^| )' +
      marker +
      '(' +
      names.map(escape).join('|') +
      ')(?=$|[,;:]| (?:ke|dari|pakai|via|lewat|dompet|kategori|subkategori|tanggal|hari ini|kemarin|besok|lusa|dan|atau|senilai|sebesar)\\b| (?:rp\\s*)?\\d)',
    'gu',
  );
  const matches = [...text.matchAll(pattern)];
  const whole = allowWhole ? aliases.filter((a) => a.name === text.trim()).map((a) => a.id) : [];
  const ids = new Set([
    ...whole,
    ...matches.flatMap((match) => aliases.filter((a) => a.name === match[1]).map((a) => a.id)),
  ]);
  const alternatives = matches.some((match) =>
    /^ (?:dan|atau)\b/u.test(text.slice(match.index! + match[0].length)),
  );
  const id = ids.size === 1 && !alternatives ? [...ids][0] : null;
  return {
    id: id && !aliases.some((a) => a.id === id && a.inactive) ? id : null,
    remaining: text.replace(pattern, ' '),
  };
}

export function parseTransaction(text: string, context?: SuggestionContext) {
  if (typeof text !== 'string' || text.length > 256 || /[\p{Cc}\p{Cf}]/u.test(text))
    throw new Error('Gunakan teks singkat dalam satu baris.');
  const input = text.trim().normalize('NFC');
  if (!input) throw new Error('Isi keterangan transaksi.');
  const normalized = nameKey(input);
  const blocked =
    /\b(?:nggak|enggak|gak|ga|ngga|nggk|engga|tak|tidak|bukan|belum|jangan|batal|rencana|berencana|mau|ingin|pengen|akan|kalau|kalo|jika|andai|misal|seandainya|mungkin|pengin|belom|hendak|bakal)\b/u.test(
      normalized,
    );
  const transfer = /^(?:transfer|tf|trf|pindah(?:kan)? saldo)\b/u.test(normalized);
  const income = /\b(?:gaji|gajian|pemasukan|terima|diterima|pendapatan|dapet|uang masuk)\b/u.test(
    normalized,
  );
  const expense = /\b(?:bayar|beli|pengeluaran|dibayar|pembelian|jajan|belanja|ngopi)\b/u.test(
    normalized,
  );
  const kind = blocked
    ? null
    : transfer
      ? 'transfer'
      : income === expense
        ? null
        : income
          ? 'income'
          : 'expense';

  const wallets = (context?.wallets ?? []).map((w) => ({
    id: w.id,
    name: nameKey(w.name),
    inactive: !!w.archived,
  }));
  const source = findNames(
    normalized,
    wallets,
    transfer ? 'dari (?:dompet )?' : '(?:dari (?:dompet )?|pakai |lewat |via |dompet |masuk ke )',
  );
  const target = transfer
    ? findNames(source.remaining, wallets, 'ke (?:dompet )?')
    : { id: null, remaining: source.remaining };
  const categories = [...(context?.categories ?? [])];
  const aliases = categories
    .filter((c) => c.kind === kind)
    .flatMap((c) => {
      const parent = categories.find((p) => p.id === c.parent_id);
      return [
        nameKey(c.name),
        ...(parent
          ? [nameKey(parent.name + '/' + c.name), nameKey(parent.name + ' / ' + c.name)]
          : []),
      ].map((name) => ({ id: c.id, name, inactive: !availableCategory(c, categories) }));
    });
  const explicit = findNames(target.remaining, aliases, '(?:kategori |subkategori )');
  const dates = extractDate(explicit.remaining, context?.now ?? Date.now());
  const amounts = [
    ...dates.remaining.matchAll(
      /(?<![\p{L}\p{N}.,])(?:rp\s*)?\d[\d.,]*(?:\s*(?:ribu|juta|rb|jt|k))?(?![\p{L}\p{N}])/giu,
    ),
  ];
  const amount = amounts.length === 1 ? amounts[0][0] : null;
  const remainder = amount ? dates.remaining.replace(amount, ' ') : dates.remaining;
  const extraNumbers = /\p{N}/u.test(remainder);
  const uncertain =
    /[\p{Sc}%~±]|\b(?:usd|eur|gbp|jpy|sgd|myr|aud|cny|dolar|dollar|dollars|cent|cents|rm|thb|baht|won|krw|euro|yen|ringgit|sekitar|kira-kira|perkiraan|antara|atau|minimal|maksimal|kurang dari|lebih dari|miliar|ribu|juta|rb|jt)\b/u.test(
      remainder,
    );
  const signed =
    amounts.length === 1 && /[+−\-–—]\s*$/.test(dates.remaining.slice(0, amounts[0].index));
  const amountText =
    blocked || uncertain || signed || extraNumbers || !amount || !parseInformalRupiah(amount)
      ? null
      : amount;
  const description = (
    amountText && amounts.length ? dates.remaining.replace(amounts[0][0], ' ') : dates.remaining
  ).trim();
  const bare = findNames(
    description.replace(/^(?:beli|bayar|jajan|terima|dapet|pengeluaran|pemasukan) /u, ''),
    aliases,
    '(?!)',
    true,
  );
  const sameWallet = transfer && source.id === target.id;
  const suffix =
    amountText && input.match(/\s+(?:rp\s*)?\d[\d.,]*(?:\s*(?:ribu|juta|rb|jt|k))?$/iu);
  const title = (suffix ? input.slice(0, suffix.index) : input)
    .slice(0, 80)
    .replace(/[\uD800-\uDBFF]$/u, '')
    .trimEnd();
  return {
    input,
    amountText,
    draft: Object.freeze({
      source: 'rules' as const,
      requiresConfirmation: true as const,
      title,
      amount: amountText ? parseInformalRupiah(amountText) : null,
      kind,
      walletId: blocked || sameWallet ? null : source.id,
      targetWalletId: blocked || sameWallet ? null : target.id,
      categoryId: blocked ? null : (explicit.id ?? bare.id),
      date: blocked ? null : dates.date,
    }),
  };
}
