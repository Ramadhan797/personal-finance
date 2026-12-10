import { nameKey } from '../../domain/catalog.ts';
import { parseInformalRupiah } from '../../utils/rupiah.ts';
import { parseTransaction, type SuggestionContext } from './parser.ts';
export type { SuggestionContext } from './parser.ts';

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
  readonly kind: 'income' | 'expense' | 'transfer' | null;
  readonly categoryId: string | null;
  readonly walletId: string | null;
  readonly targetWalletId: string | null;
  readonly date: string | null;
}

export interface LocalFinancialAssistant {
  readonly execution: 'on-device';
  readonly sessionSignal: AbortSignal;
  isAvailable(): Promise<boolean>;
  availability(): Promise<{
    device: DeviceCapability;
    provider: TransactionSuggestion['source'];
    inference: 'not-installed' | 'unavailable' | 'available';
  }>;
  suggestTransaction(
    text: string,
    signal?: AbortSignal,
    context?: SuggestionContext,
  ): Promise<TransactionSuggestion>;
}

type Inference = (text: string, signal: AbortSignal) => Promise<unknown>;

function validatedGeneration(
  raw: unknown,
  draft: TransactionSuggestion,
  input: string,
  amountToken: string,
): TransactionSuggestion {
  if (!raw || typeof raw !== 'object' || draft.amount === null) return draft;
  const data = raw as Record<string, unknown>;
  if (
    Object.keys(data).length !== 3 ||
    !['title', 'kind', 'amountText'].every((key) => Object.hasOwn(data, key)) ||
    typeof data.title !== 'string' ||
    !data.title.trim() ||
    typeof data.amountText !== 'string' ||
    !['income', 'expense', 'transfer', 'unknown'].some((kind) => kind === data.kind)
  )
    return draft;

  const kind = data.kind === 'unknown' ? null : data.kind;
  const title = data.title;
  if (
    title.length > 80 ||
    title !== title.trim() ||
    /[\p{Cc}\p{Cf}]/u.test(title) ||
    nameKey(data.amountText) !== amountToken ||
    parseInformalRupiah(data.amountText) !== draft.amount ||
    !(' ' + input + ' ').includes(' ' + title + ' ') ||
    kind !== draft.kind
  )
    return draft;
  return Object.freeze({ ...draft, source: 'apple-foundation-models', title });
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
    sessionSignal: session,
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
    async suggestTransaction(text, request, context) {
      check(request);
      const { draft, amountText, input } = parseTransaction(text, context);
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
        if (!infer || !amountText || (await probe()) !== 'capable') return draft;
        check(request);
        const raw = await infer(input, job.signal);
        check(request);
        return validatedGeneration(raw, draft, input, amountText);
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
