import type { Book } from '../types/finance.ts';
import type { Obligation, DebtCommand, PaymentDraft } from '../types/planning.ts';
import { availableCategory } from './catalog.ts';
import { ensure, safeMoney, put, version, validDay } from './planValidation.ts';

import { dateKey, parseJakarta } from '../utils/jakarta.ts';

export function outstanding(book: Book, o: Obligation) {
  return safeMoney(
    book.payments.reduce(
      (left, p) => (p.obligation_id === o.id && !p.archived ? left - BigInt(p.principal) : left),
      BigInt(o.principal),
    ),
  );
}
export function debtStatus(book: Book, o: Obligation, now: number) {
  const left = outstanding(book, o);
  return o.archived
    ? 'Diarsipkan'
    : left === 0
      ? 'Lunas'
      : o.due && o.due < dateKey(now)
        ? 'Lewat jatuh tempo'
        : left < o.principal
          ? 'Dibayar sebagian'
          : 'Aktif';
}
// Pokok berasal langsung dari fakta pinjaman/pembayaran. Pengarsipan kewajiban hanya mengubah tampilan.
export function obligationBalances(book: Book) {
  const walletDeltas = new Map<string, bigint>();
  const contracts = new Map(book.obligations.map((o) => [o.id, o]));
  const movements: {
    id: string;
    obligationId: string;
    walletId: string;
    day: string;
    amount: number;
    title: string;
  }[] = [];
  let debts = 0n,
    receivables = 0n;
  function post(
    o: Obligation,
    id: string,
    walletId: string,
    day: string,
    amount: number,
    title: string,
  ) {
    if (!amount) return;
    walletDeltas.set(walletId, (walletDeltas.get(walletId) ?? 0n) + BigInt(amount));
    movements.push({
      id,
      obligationId: o.id,
      walletId,
      day,
      amount,
      title: title + ' · ' + o.title,
    });
  }
  for (const o of book.obligations) {
    const n = BigInt(o.principal),
      debt = o.kind === 'debt';
    if (debt) debts += n;
    else receivables += n;
    if (o.wallet_id)
      post(
        o,
        'awal:' + o.id,
        o.wallet_id,
        o.opened,
        debt ? o.principal : -o.principal,
        debt ? 'Pencairan utang' : 'Penyaluran piutang',
      );
  }
  for (const p of book.payments)
    if (!p.archived) {
      const o = contracts.get(p.obligation_id);
      ensure(o, 'Pembayaran kehilangan kewajiban asal.');
      const n = BigInt(p.principal),
        debt = o.kind === 'debt';
      if (debt) debts -= n;
      else receivables -= n;
      post(
        o,
        'bayar:' + p.id,
        p.wallet_id,
        p.paid,
        debt ? -p.principal : p.principal,
        debt ? 'Pembayaran pokok' : 'Penerimaan pokok',
      );
    }
  return { walletDeltas, movements, debts: safeMoney(debts), receivables: safeMoney(receivables) };
}
function walletAllowed(book: Book, id: string, previous?: string | null) {
  return book.wallets.some((w) => w.id === id && (!w.archived || w.id === previous));
}
const validAmount = (n: number) => Number.isSafeInteger(n) && n >= 0;
function writePayment(book: Book, v: PaymentDraft, expected: number | undefined, now: number) {
  const old = book.payments.find((p) => p.id === v.id),
    o = book.obligations.find((o) => o.id === v.obligation_id);
  version(old, expected);
  ensure(
    v.id && o && !o.archived && !old?.archived && (!old || old.obligation_id === o.id),
    'Pembayaran tidak tersedia.',
  );
  ensure(walletAllowed(book, v.wallet_id, old?.wallet_id), 'Pilih dompet pembayaran aktif.');
  ensure(
    validDay(v.paid) && v.paid >= o.opened && v.paid <= dateKey(now),
    'Periksa tanggal pembayaran.',
  );
  ensure([v.principal, v.interest, v.fee].every(validAmount), 'Nominal pembayaran tidak valid.');
  const charges = safeMoney(BigInt(v.interest) + BigInt(v.fee));
  ensure(safeMoney(BigInt(v.principal) + BigInt(charges)) > 0, 'Isi pokok, bunga, atau biaya.');
  ensure(
    v.principal <= outstanding(book, o) + (old?.principal ?? 0),
    'Pokok pembayaran melebihi sisa kewajiban.',
  );
  const updated_at = Math.max(now, (old?.updated_at ?? 0) + 1);
  let entry_id = old?.entry_id ?? null;
  const entry = entry_id ? book.entries.find((t) => t.id === entry_id) : undefined;
  if (charges) {
    const kind = o.kind === 'debt' ? 'expense' : 'income',
      cat = book.categories.find((c) => c.id === v.category_id);
    ensure(
      cat?.kind === kind &&
        (availableCategory(cat, book.categories) || entry?.category_id === cat.id),
      'Pilih kategori bunga dan biaya yang sesuai.',
    );
    entry_id = entry_id ?? 'pembayaran:' + v.id;
    ensure(
      entry || !book.entries.some((t) => t.id === entry_id),
      'ID transaksi bunga sudah digunakan.',
    );
    book.entries = put(book.entries, {
      id: entry_id,
      wallet_id: v.wallet_id,
      kind,
      category_id: cat.id,
      target_id: null,
      title: 'Bunga dan biaya · ' + o.title,
      notes: '',
      amount: charges,
      occurred_at: parseJakarta(v.paid + ' 00:00')!,
      archived: 0,
      created_at: entry?.created_at ?? now,
      updated_at,
    });
  } else if (entry) book.entries = put(book.entries, { ...entry, archived: 1, updated_at });
  book.payments = put(book.payments, {
    id: v.id,
    obligation_id: o.id,
    wallet_id: v.wallet_id,
    paid: v.paid,
    principal: v.principal,
    interest: v.interest,
    fee: v.fee,
    entry_id,
    archived: 0,
    created_at: old?.created_at ?? now,
    updated_at,
  });
}
export function changeDebt(book: Book, c: DebtCommand, now: number) {
  if (c.type === 'payment') return writePayment(book, c.value, c.expectedUpdatedAt, now);
  if (c.type === 'payment-void') {
    const p = book.payments.find((p) => p.id === c.id);
    version(p, c.expectedUpdatedAt);
    ensure(
      p && !p.archived && book.obligations.some((o) => o.id === p.obligation_id && !o.archived),
      'Pembayaran tidak dapat dibatalkan.',
    );
    const updated_at = Math.max(now, p.updated_at + 1);
    book.payments = put(book.payments, { ...p, archived: 1, updated_at });
    if (p.entry_id)
      book.entries = book.entries.map((t) =>
        t.id === p.entry_id ? { ...t, archived: 1, updated_at } : t,
      );
    return;
  }
  const id = c.type === 'obligation' ? c.value.id : c.id,
    old = book.obligations.find((o) => o.id === id);
  version(old, c.expectedUpdatedAt);
  const updated_at = Math.max(now, (old?.updated_at ?? 0) + 1);
  if (c.type === 'obligation-status') {
    ensure(old && !!old.archived !== c.archived, 'Status kewajiban telah berubah.');
    book.obligations = put(book.obligations, { ...old, archived: Number(c.archived), updated_at });
    return;
  }
  const v = c.value,
    title = v.title.trim(),
    party = v.party.trim();
  ensure(
    id &&
      title &&
      title.length <= 80 &&
      party &&
      party.length <= 80 &&
      v.notes.length <= 2000 &&
      !old?.archived,
    'Periksa judul, nama pihak, dan catatan.',
  );
  ensure(
    ['debt', 'receivable'].includes(v.kind) && (!old || old.kind === v.kind),
    'Jenis kewajiban tidak valid.',
  );
  ensure(
    validAmount(v.principal) && v.principal > 0 && validAmount(v.installment),
    'Periksa pokok dan cicilan.',
  );
  ensure(
    validDay(v.opened) &&
      v.opened <= dateKey(now) &&
      (!v.due || (validDay(v.due) && v.due >= v.opened)),
    'Periksa tanggal mulai dan jatuh tempo.',
  );
  if (old) {
    ensure(
      old.principal === v.principal && old.wallet_id === v.wallet_id && old.opened === v.opened,
      'Pokok awal, tanggal mulai dan pencairan telah dicatat.',
    );
  } else if (v.wallet_id !== null)
    ensure(
      c.confirmWallet && walletAllowed(book, v.wallet_id),
      'Konfirmasikan pencairan dan pilih dompet aktif.',
    );
  book.obligations = put(book.obligations, {
    ...v,
    title,
    party,
    archived: 0,
    created_at: old?.created_at ?? now,
    updated_at,
  });
}
