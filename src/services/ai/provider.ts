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
  readonly source: 'rules';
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
    provider: 'rules';
    inference: 'not-installed';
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
  const ambiguous = /[+−\-,.\p{Sc}]$|\b(?:USD|EUR|GBP|JPY|SGD|MYR|AUD|CNY)$/iu.test(description);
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

export function createAssistant(
  probe: () => Promise<DeviceCapability>,
  session: AbortSignal,
  active: () => boolean,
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
      return { device, provider: 'rules', inference: 'not-installed' };
    },
    async suggestTransaction(text, request) {
      check(request);
      const draft = suggest(text);
      await Promise.resolve();
      check(request);
      return draft;
    },
  };
}
