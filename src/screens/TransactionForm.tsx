import { useState } from 'react';
import { Keyboard, StyleSheet, Text, View } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { router } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { movementLabels, orderedCategories, availableCategory } from '../domain/catalog';
import type { Movement } from '../types/finance';
import { Field, Pick, Button, useAction, back, ui } from '../components/controls';
import { formatRupiah, parseRupiah } from '../utils/rupiah';
import { jakartaInput, parseJakarta } from '../utils/jakarta';
import { colors, space, type } from '../design/theme';
import { Glyph } from '../components/Glyph';
import { FrostedCard } from '../components/HomeCards';
import { FinanceForm, FormGroup } from './FinanceForm';
import { CategoryForm } from './CategoryForm';

export function TransactionForm({ id, initialKind = 'expense' }: { id?: string; initialKind?: 'income' | 'expense' | 'transfer' }) {
  const { book, save } = useHome(),
    old = book.entries.find((e) => e.id === id && !e.archived);
  const [expectedUpdatedAt] = useState(old?.updated_at);
  const [key] = useState(() => id ?? randomUUID()),
    [kind, setKind] = useState<Movement>(old?.kind ?? initialKind);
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
    color: c.color,
    label: [book.categories.find((p) => p.id === c.parent_id)?.name, c.name]
      .filter(Boolean)
      .join(' / '),
  }));
  const amountValue = parseRupiah(amount);
  async function submit() {
    Keyboard.dismiss();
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
    <FinanceForm
      label="Simpan transaksi"
      busy={action.busy}
      error={action.error}
      onSave={() => action.run(submit)}
      title={
        id ? 'Edit transaksi' : kind === 'transfer' ? 'Transfer antar-dompet' : 'Tambah transaksi'
      }
    >
      <View style={styles.typeSelector}>
        <Pick
          label="Jenis transaksi"
          value={kind}
          options={Object.entries(movementLabels).map(([value, label]) => ({ value, label }))}
          onChange={(v) => {
            setKind(v as Movement);
            setCategory('');
          }}
        />
      </View>
      <FrostedCard>
        <Field
          label="Nominal (Rp)"
          numeric
          inputMode="numeric"
          inputStyle={[styles.amount, amount.length > 13 && styles.longAmount]}
          value={amount}
          onChange={(value) => {
            setAmount(value);
            action.clearError();
          }}
          onBlur={() => {
            if (amountValue !== null) setAmount(formatRupiah(amountValue).slice(2));
          }}
          placeholder="25.000"
        />
        <Text style={ui.muted}>Rupiah bulat. Titik memisahkan ribuan.</Text>
      </FrostedCard>
      <FormGroup title="Rincian transaksi">
        <Field
          label="Judul transaksi"
          value={title}
          onChange={setTitle}
          placeholder={kind === 'transfer' ? 'Misalnya Isi saldo' : 'Misalnya Makan siang'}
        />
        <Pick
          searchable
          label={kind === 'transfer' ? 'Dompet asal' : 'Dompet'}
          value={wallet}
          options={wallets}
          onChange={(v) => {
            setWallet(v);
            if (v === target) setTarget('');
          }}
        />
        {kind === 'transfer' && (
          <>
            <Glyph name="transfer" size={18} color={colors.gold} />
            <Pick
              searchable
              label="Dompet tujuan"
              value={target}
              options={targets}
              onChange={setTarget}
              emptyMessage="Tambahkan dompet lain sebagai tujuan transfer."
            />
            <Text style={ui.muted}>
              {target && amountValue
                ? formatRupiah(amountValue) +
                  ' dipindahkan dari ' +
                  (wallets.find((w) => w.value === wallet)?.label ?? 'dompet asal') +
                  ' ke ' +
                  (targets.find((w) => w.value === target)?.label ?? 'dompet tujuan') +
                  '.'
                : 'Transfer memerlukan dua dompet berbeda.'}
            </Text>
          </>
        )}
        {(wallets.length === 0 || (kind === 'transfer' && targets.length === 0)) && (
          <Button label="Tambah dompet" onPress={() => router.push('/dompet-form')} />
        )}
        {isCashFlow && (
          <>
            <Pick
              searchable
              label="Kategori"
              value={category}
              options={categories}
              onChange={setCategory}
              emptyMessage="Buat kategori untuk jenis transaksi ini."
            />
            <Button label="Buat kategori baru" onPress={() => setCreating(true)} />
          </>
        )}
      </FormGroup>
      <FormGroup title="Waktu dan catatan">
        <Field
          label="Tanggal dan waktu WIB"
          value={date}
          onChange={setDate}
          placeholder="2026-12-03 14:30"
        />
        <Field label="Catatan (opsional)" value={notes} onChange={setNotes} multiline />
      </FormGroup>
      {(kind === 'increase' || kind === 'decrease') && (
        <Text style={ui.muted}>
          Koreksi mengubah saldo dompet dan dicatat terpisah dari arus pemasukan dan pengeluaran.
        </Text>
      )}
    </FinanceForm>
  );
}

const styles = StyleSheet.create({
  typeSelector: { backgroundColor: colors.dock, padding: space.md, borderRadius: 18 },
  amount: {
    ...type.hero,
    color: colors.text,
    backgroundColor: 'transparent',
    borderWidth: 0,
    paddingHorizontal: 0,
    paddingVertical: space.sm,
  },
  longAmount: { fontSize: 24, letterSpacing: 0 },
});
