import type { Book, Command, Draft, Wallet, Category, Transaction } from '../types/finance.ts';
import {
  availableCategory,
  movementLabels,
  nameKey,
  orderedCategories,
  walletTypes,
} from './catalog.ts';
import { changeSavings, funds } from './savings.ts';
import { changeDebt } from './obligations.ts';
import { changeSchedule } from './scheduler.ts';
import { overview } from './summary.ts';

import { changeBudget, newAlerts } from './budgets.ts';

function requireValue(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}
function text(value: string, max: number) {
  const s = value.trim();
  requireValue(s && s.length <= max, 'Nama atau judul kosong atau terlalu panjang.');
  return s;
}
function appearance(icon: string | null, color: string | null) {
  requireValue(
    icon && icon.length <= 32 && color && /^#[a-f0-9]{6}$/i.test(color),
    'Pilih ikon dan warna.',
  );
}
function replace<T extends Wallet | Category | Transaction>(
  rows: T[],
  v: Draft<T>,
  edit: boolean,
  now: number,
  expectedUpdatedAt?: number,
): T[] {
  const old = rows.find((r) => r.id === v.id);
  requireValue(
    v.id && (edit ? old && !old.archived : !old),
    'Data telah berubah atau sudah disimpan.',
  );
  if (edit)
    requireValue(
      old?.updated_at === expectedUpdatedAt,
      'Data ini sudah diubah. Buka kembali formulir untuk melihat perubahan terbaru.',
    );
  const row = {
    ...v,
    created_at: old?.created_at ?? now,
    updated_at: old ? Math.max(now, old.updated_at + 1) : now,
    archived: 0,
  } as T;
  return old ? rows.map((r) => (r === old ? row : r)) : [...rows, row];
}
export function applyCommand(
  book: Book,
  command: Command,
  revision: number,
  now = Date.now(),
): Book {
  requireValue(
    book.revision === revision,
    'Data berubah. Buka kembali formulir untuk melanjutkan.',
  );
  const next = { ...book, revision: revision + 1 };
  if (
    command.type === 'schedule' ||
    command.type === 'schedule-status' ||
    command.type === 'schedule-run' ||
    command.type === 'occurrence'
  ) {
    changeSchedule(next, command, now, (draft, cmd) =>
      applyCommand(draft, cmd, draft.revision, now),
    );
  } else if (
    command.type === 'obligation' ||
    command.type === 'obligation-status' ||
    command.type === 'payment' ||
    command.type === 'payment-void'
  ) {
    changeDebt(next, command, now);
  } else if (
    command.type === 'goal' ||
    command.type === 'goal-status' ||
    command.type === 'allocation'
  ) {
    changeSavings(next, command, now);
  } else if (command.type === 'budget' || command.type === 'budget-archive') {
    changeBudget(next, command, now);
  } else if (command.type === 'wallet') {
    const v = { ...command.value, name: text(command.value.name, 80) };
    requireValue(
      Object.hasOwn(walletTypes, v.type) && Number.isSafeInteger(v.opening) && v.opening >= 0,
      'Tipe dompet atau saldo awal tidak valid.',
    );
    requireValue(
      !book.wallets.some((w) => w.id !== v.id && nameKey(w.name) === nameKey(v.name)),
      'Nama dompet sudah digunakan.',
    );
    appearance(v.icon, v.color);
    next.wallets = replace(book.wallets, v, command.edit, now, command.expectedUpdatedAt);
    if (command.onboard) {
      requireValue(!book.onboarded && !command.edit, 'Penyiapan sudah selesai.');
      next.onboarded = true;
    }
  } else if (command.type === 'category') {
    const v = { ...command.value, name: text(command.value.name, 80) };
    requireValue(v.kind === 'income' || v.kind === 'expense', 'Jenis kategori tidak valid.');
    const old = book.categories.find((c) => c.id === v.id);
    requireValue(!old || old.kind === v.kind, 'Jenis kategori tersimpan harus tetap.');
    requireValue(
      !book.categories.some(
        (c) =>
          c.id !== v.id &&
          c.kind === v.kind &&
          c.parent_id === v.parent_id &&
          nameKey(c.name) === nameKey(v.name),
      ),
      'Nama kategori sudah digunakan pada kelompok ini.',
    );
    if (v.parent_id !== null) {
      const parent = book.categories.find((c) => c.id === v.parent_id);
      requireValue(
        parent && parent.kind === v.kind && availableCategory(parent, book.categories),
        'Induk kategori tidak valid.',
      );
    }
    appearance(v.icon, v.color);
    if (!old || old.parent_id !== v.parent_id)
      v.position =
        Math.max(
          -1,
          ...book.categories
            .filter((c) => c.kind === v.kind && c.parent_id === v.parent_id)
            .map((c) => c.position),
        ) + 1;
    else v.position = old.position;
    next.categories = replace(book.categories, v, command.edit, now, command.expectedUpdatedAt);
    requireValue(
      availableCategory(next.categories.find((c) => c.id === v.id)!, next.categories),
      'Hubungan kategori membentuk siklus.',
    );
  } else if (command.type === 'transaction') {
    requireValue(
      !book.payments.some((p) => p.entry_id === command.value.id),
      'Ubah melalui riwayat pembayaran.',
    );
    const v = {
      ...command.value,
      title: text(command.value.title, 120),
      notes: command.value.notes.trim(),
    };
    requireValue(
      Object.hasOwn(movementLabels, v.kind) && Number.isSafeInteger(v.amount) && v.amount > 0,
      'Nominal harus berupa rupiah bulat positif.',
    );
    requireValue(
      Number.isSafeInteger(v.occurred_at) &&
        Number.isFinite(new Date(v.occurred_at).getTime()) &&
        v.notes.length <= 2000,
      'Tanggal atau catatan tidak valid.',
    );
    const old = command.edit ? book.entries.find((t) => t.id === v.id) : undefined;
    const wallet = (id: string | null, prior?: string | null) =>
      book.wallets.some((w) => w.id === id && (!w.archived || w.id === prior));
    requireValue(wallet(v.wallet_id, old?.wallet_id), 'Pilih dompet aktif.');
    if (v.kind === 'transfer')
      requireValue(
        v.target_id !== v.wallet_id && wallet(v.target_id, old?.target_id),
        'Pilih dua dompet yang berbeda.',
      );
    else requireValue(v.target_id === null, 'Tujuan hanya berlaku untuk transfer.');
    if (v.kind === 'income' || v.kind === 'expense') {
      const cat = book.categories.find((c) => c.id === v.category_id);
      requireValue(
        cat &&
          cat.kind === v.kind &&
          (availableCategory(cat, book.categories) || cat.id === old?.category_id),
        'Pilih kategori aktif sesuai jenis transaksi.',
      );
    } else
      requireValue(
        v.category_id === null,
        'Kategori hanya berlaku untuk pemasukan atau pengeluaran.',
      );
    next.entries = replace(book.entries, v, command.edit, now, command.expectedUpdatedAt);
  } else if (command.type === 'move') {
    const c = book.categories.find((c) => c.id === command.id);
    requireValue(c && !c.archived, 'Kategori tidak tersedia.');
    const siblings = orderedCategories(
      book.categories.filter(
        (x) => !x.archived && x.kind === c.kind && x.parent_id === c.parent_id,
      ),
    );
    const i = siblings.indexOf(c),
      j = i + command.step;
    requireValue(j >= 0 && j < siblings.length, 'Posisi sudah berada di batas.');
    [siblings[i], siblings[j]] = [siblings[j], siblings[i]];
    const order = new Map(siblings.map((x, k) => [x.id, k]));
    next.categories = book.categories.map((x) =>
      order.has(x.id)
        ? { ...x, position: order.get(x.id)!, updated_at: Math.max(now, x.updated_at + 1) }
        : x,
    );
  } else if (command.type === 'archive') {
    const { id, table, archived } = command;
    requireValue(
      table !== 'entries' || !book.payments.some((p) => p.entry_id === id),
      'Batalkan melalui riwayat pembayaran.',
    );
    requireValue(
      book[table].some((r) => r.id === id),
      'Data tidak ditemukan.',
    );
    requireValue(table !== 'entries' || archived, 'Transaksi terhapus tidak dapat diaktifkan.');
    const update = <T extends Wallet | Category | Transaction>(rows: T[]) =>
      rows.map((r) =>
        r.id === id
          ? { ...r, archived: Number(archived), updated_at: Math.max(now, r.updated_at + 1) }
          : r,
      );
    if (table === 'entries') next.entries = update(book.entries);
    if (table === 'wallets') next.wallets = update(book.wallets);
    if (table === 'categories') next.categories = update(book.categories);
  }
  if (
    command.type === 'payment-void' ||
    (command.type === 'archive' && command.table === 'entries' && command.archived)
  ) {
    next.occurrences = book.occurrences.map((e) =>
      e.status === 'recorded' &&
      (command.type === 'payment-void' ? e.payment_id : e.entry_id) === command.id
        ? { ...e, status: 'cancelled', updated_at: Math.max(now, e.updated_at + 1) }
        : e,
    );
  }
  const summary = overview(next);
  if (next.allocations.length) {
    funds(next, summary.balance);
    for (const [id, balance] of summary.balances) funds(next, balance, id);
  } // Batalkan seluruh perintah jika salah satu agregat melampaui batas aman.
  const alerts = newAlerts(next, now);
  if (alerts.length) next.budget_alerts = [...next.budget_alerts, ...alerts];
  return next;
}
