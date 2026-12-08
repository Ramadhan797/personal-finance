import { parseRupiah } from '../../utils/rupiah.ts';

export const capabilityStates = [
  'unsupported-platform',
  'unsupported-system',
  'ineligible-device',
  'disabled',
  'model-not-ready',
  'unsupported-language',
  'capable',
  'unknown',
] as const;
export type DeviceCapability = (typeof capabilityStates)[number];

export interface TransactionSuggestion {
  readonly source: 'rules' | 'apple-foundation-models';
  readonly requiresConfirmation: true;
  readonly title: string;
  readonly amount: number | null;
  readonly kind: 'income' | 'expense' | null;
  readonly categoryId: null;
}

export interface LocalFinancialAssistant {
  readonly execution: 'on-device';
  isAvailable(): Promise<boolean>;
  availability(): Promise<{
    device: DeviceCapability;
    provider: TransactionSuggestion['source'];
    inference: 'not-installed' | 'unavailable' | 'available';
  }>;
  suggestTransaction(text: string, signal?: AbortSignal): Promise<TransactionSuggestion>;
}

// Tata bahasa sengaja sempit. Nominal ambigu dibiarkan kosong untuk ditinjau.
function suggest(text: string): TransactionSuggestion {
  if (typeof text !== 'string' || text.length > 256 || /[\p{Cc}\p{Cf}]/u.test(text))
    throw new Error('Gunakan teks singkat dalam satu baris.');
  const input = text.trim().normalize('NFC');
  if (!input) throw new Error('Isi keterangan transaksi.');
  const match = /^([^\d]+?)\s+(?:Rp\s*)?(\d[\d.]*)$/iu.exec(input);
  const description = match?.[1].trim() ?? '';
  const ambiguous =
    /[+−\-,.]$|[\p{Sc}\p{N}%~±]|\b(?:USD|EUR|GBP|JPY|SGD|MYR|AUD|CNY|sekitar|kira-kira|perkiraan|antara|atau|minimal|maksimal|kurang dari|lebih dari|ribu|juta|miliar)\b/iu.test(
      description,
    );
  const amount = match && !ambiguous ? parseRupiah(match[2]) : null;
  const validAmount = amount !== null && amount > 0;
  const title = validAmount ? description : input;
  if (title.length > 80) throw new Error('Judul maksimal 80 karakter.');
  const kind = /^(?:gaji|pemasukan|terima)\b/iu.test(title)
    ? 'income'
    : /^(?:bayar|beli|pengeluaran)\b/iu.test(title)
      ? 'expense'
      : null;
  return Object.freeze({
    source: 'rules',
    requiresConfirmation: true,
    title,
    amount: validAmount ? amount : null,
    kind,
    categoryId: null,
  });
}

type Inference = (text: string, signal: AbortSignal) => Promise<unknown>;

function validatedGeneration(
  raw: unknown,
  draft: TransactionSuggestion,
  input: string,
): TransactionSuggestion {
  if (!raw || typeof raw !== 'object' || draft.amount === null) return draft;
  const data = raw as Record<string, unknown>;
  if (
    Object.keys(data).length !== 3 ||
    !['title', 'kind', 'amountText'].every((key) => Object.hasOwn(data, key)) ||
    typeof data.title !== 'string' ||
    !data.title.trim() ||
    typeof data.amountText !== 'string' ||
    !['income', 'expense', 'unknown'].some((kind) => kind === data.kind)
  )
    return draft;

  // Periksa kutipan berdasarkan token lengkap, bukan kecocokan sebagian angka atau kata.
  const amountToken = input.slice(draft.title.length).trim();
  if (
    data.amountText !== amountToken ||
    parseRupiah(data.amountText) !== draft.amount ||
    !(' ' + draft.title + ' ').includes(' ' + data.title + ' ')
  )
    return draft;
  const income = /\b(?:gaji|pemasukan|terima|diterima|pendapatan)\b/iu.test(draft.title);
  const expense = /\b(?:bayar|beli|pengeluaran|dibayar|pembelian)\b/iu.test(draft.title);
  const kind = data.kind === 'income' || data.kind === 'expense' ? data.kind : null;
  if (
    (draft.kind && draft.kind !== kind) ||
    (kind && (income === expense || (kind === 'income') !== income))
  )
    return draft;
  return Object.freeze({ ...draft, source: 'apple-foundation-models', title: data.title, kind });
}

export function createAssistant(
  probe: () => Promise<DeviceCapability>,
  session: AbortSignal,
  active: () => boolean,
  infer?: Inference,
): LocalFinancialAssistant {
  function check(request?: AbortSignal) {
    if (session.aborted || request?.aborted || !active())
      throw new Error('Sesi asisten telah berakhir.');
  }
  return {
    execution: 'on-device',
    async isAvailable() {
      return !session.aborted && active();
    },
    async availability() {
      check();
      const device = await probe().catch(() => 'unknown' as const);
      check();
      if (infer && device === 'capable')
        return { device, provider: 'apple-foundation-models', inference: 'available' };
      return { device, provider: 'rules', inference: infer ? 'unavailable' : 'not-installed' };
    },
    async suggestTransaction(text, request) {
      check(request);
      const draft = suggest(text);
      const job = new AbortController();
      let invalidate!: () => void;
      const cancelled = new Promise<never>((_, reject) => {
        invalidate = () => {
          job.abort();
          reject(new Error('Sesi asisten telah berakhir.'));
        };
      });
      session.addEventListener('abort', invalidate);
      request?.addEventListener('abort', invalidate);
      async function generate() {
        if (!infer || draft.amount === null || (await probe()) !== 'capable') return draft;
        check(request);
        const input = text.trim().normalize('NFC');
        const raw = await infer(input, job.signal);
        check(request);
        return validatedGeneration(raw, draft, input);
      }
      try {
        const result = await Promise.race([generate(), cancelled]);
        check(request);
        return result;
      } catch {
        check(request);
        return draft;
      } finally {
        session.removeEventListener('abort', invalidate);
        request?.removeEventListener('abort', invalidate);
      }
    },
  };
}
