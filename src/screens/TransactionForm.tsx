import { useState } from 'react';
import { Text } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { router } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { movementLabels, orderedCategories, availableCategory } from '../domain/catalog';
import type { Movement } from '../types/finance';
import { Page, Field, Pick, Button, Feedback, useAction, back, ui } from '../components/controls';
import { parseRupiah } from '../utils/rupiah';
import { jakartaInput, parseJakarta } from '../utils/jakarta';
import { CategoryForm } from './CategoryForm';

export function TransactionForm({ id, transfer = false }: { id?: string; transfer?: boolean }) {
  const { book, save } = useHome(),
    old = book.entries.find((e) => e.id === id && !e.archived);
  const [expectedUpdatedAt] = useState(old?.updated_at);
  const [key] = useState(() => id ?? randomUUID()),
    [kind, setKind] = useState<Movement>(old?.kind ?? (transfer ? 'transfer' : 'expense'));
  const [amount, setAmount] = useState(old ? String(old.amount) : ''),
    [title, setTitle] = useState(old?.title ?? ''),
    [notes, setNotes] = useState(old?.notes ?? '');
  const [wallet, setWallet] = useState(
      old?.wallet_id ?? book.wallets.find((w) => !w.archived)?.id ?? '',
    ),
    [target, setTarget] = useState(old?.target_id ?? '');
  const [category, setCategory] = useState(old?.category_id ?? ''),
    [date, setDate] = useState(() => jakartaInput(old?.occurred_at ?? Date.now()));
  const [creating, setCreating] = useState(false);
  const action = useAction();
  const wallets = book.wallets
    .filter((w) => !w.archived || w.id === old?.wallet_id)
    .map((w) => ({ value: w.id, label: w.name }));
  const targets = book.wallets
    .filter((w) => w.id !== wallet && (!w.archived || w.id === old?.target_id))
    .map((w) => ({ value: w.id, label: w.name }));
  const isCashFlow = kind === 'income' || kind === 'expense';
  const categories = orderedCategories(
    book.categories.filter(
      (c) =>
        c.kind === kind && (availableCategory(c, book.categories) || c.id === old?.category_id),
    ),
  ).map((c) => ({
    value: c.id,
    label: [book.categories.find((p) => p.id === c.parent_id)?.name, c.name]
      .filter(Boolean)
      .join(' / '),
  }));
  async function submit() {
    const value = parseRupiah(amount),
      timestamp =
        old && jakartaInput(old.occurred_at) === date ? old.occurred_at : parseJakarta(date);
    if (!value) throw new Error('Isi nominal rupiah bulat yang lebih besar dari nol.');
    if (timestamp === null) throw new Error('Periksa tanggal dan jam WIB.');
    await save({
      type: 'transaction',
      edit: !!id,
      expectedUpdatedAt,
      value: {
        id: key,
        kind,
        amount: value,
        title,
        occurred_at: timestamp,
        notes,
        wallet_id: wallet,
        target_id: kind === 'transfer' ? target : null,
        category_id: isCashFlow ? category : null,
      },
    });
    back();
  }
  if (creating && isCashFlow)
    return (
      <CategoryForm
        kind={kind}
        cancel={() => setCreating(false)}
        finish={(id) => {
          setCategory(id);
          setCreating(false);
        }}
      />
    );
  return (
    <Page
      title={
        id ? 'Edit transaksi' : kind === 'transfer' ? 'Transfer antar-dompet' : 'Tambah transaksi'
      }
    >
      <Pick
        label="Jenis transaksi"
        value={kind}
        options={Object.entries(movementLabels).map(([value, label]) => ({ value, label }))}
        onChange={(v) => {
          setKind(v as Movement);
          setCategory('');
        }}
      />
      <Field
        label="Nominal (Rp)"
        numeric
        value={amount}
        onChange={setAmount}
        placeholder="25.000"
      />
      <Field
        label="Judul transaksi"
        value={title}
        onChange={setTitle}
        placeholder={kind === 'transfer' ? 'Misalnya Isi saldo' : 'Misalnya Makan siang'}
      />
      <Pick
        label={kind === 'transfer' ? 'Dompet asal' : 'Dompet'}
        value={wallet}
        options={wallets}
        onChange={(v) => {
          setWallet(v);
          if (v === target) setTarget('');
        }}
      />
      {(wallets.length === 0 || (kind === 'transfer' && targets.length === 0)) && (
        <Button label="Tambah dompet" onPress={() => router.push('/dompet-form')} />
      )}
      {kind === 'transfer' && (
        <Pick label="Dompet tujuan" value={target} options={targets} onChange={setTarget} />
      )}
      {isCashFlow && (
        <>
          <Pick label="Kategori" value={category} options={categories} onChange={setCategory} />
          <Button label="Buat kategori baru" onPress={() => setCreating(true)} />
        </>
      )}
      <Field
        label="Tanggal dan waktu WIB"
        value={date}
        onChange={setDate}
        placeholder="2026-12-03 14:30"
      />
      <Field label="Catatan (opsional)" value={notes} onChange={setNotes} multiline />
      {(kind === 'increase' || kind === 'decrease') && (
        <Text style={ui.muted}>
          Koreksi mengubah saldo dompet dan dicatat terpisah dari arus pemasukan dan pengeluaran.
        </Text>
      )}
      <Feedback message={action.error} />
      <Button
        primary
        disabled={action.busy}
        label="Simpan transaksi"
        onPress={() => action.run(submit)}
      />
    </Page>
  );
}
