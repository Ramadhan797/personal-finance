import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import { Text, View } from 'react-native';
import { Page, Button, Field, Pick, Feedback, ui, useAction, back } from '../components/controls';
import { useHome } from '../hooks/useHome';
import { dateKey } from '../domain/analytics';
import { availableCategory } from '../domain/catalog';
import { outstanding } from '../domain/obligations';
import { safeMoney } from '../domain/planValidation';
import { formatRupiah as rp, parseRupiah } from '../utils/rupiah';
export default function PaymentForm() {
  const { book, save, today } = useHome(),
    { id, payment } = useLocalSearchParams<{ id: string; payment?: string }>(),
    o = book.obligations.find((o) => o.id === id);
  const p = book.payments.find((p) => p.obligation_id === id && p.id === payment),
    entry = book.entries.find((t) => t.id === p?.entry_id);
  const left = o ? outstanding(book, o) : 0;
  const [key] = useState(() => payment ?? randomUUID()),
    [version] = useState(p?.updated_at),
    [wallet, setWallet] = useState(p?.wallet_id ?? ''),
    [paid, setPaid] = useState(p?.paid ?? dateKey(today)),
    [principal, setPrincipal] = useState(
      String(p?.principal ?? (o?.installment ? Math.min(left, o.installment) : '')),
    ),
    [interest, setInterest] = useState(String(p?.interest || '')),
    [fee, setFee] = useState(String(p?.fee || '')),
    [category, setCategory] = useState(entry?.category_id ?? ''),
    [confirm, setConfirm] = useState(false);
  const a = useAction(),
    debt = o?.kind === 'debt',
    charges = !!(parseRupiah(interest) || parseRupiah(fee));
  if (!o || o.archived || (payment && (!p || p.archived)))
    return (
      <Page title="Pembayaran">
        <Text style={ui.text}>Pembayaran tidak tersedia.</Text>
      </Page>
    );
  const numbers = [principal, interest, fee].map((s) => parseRupiah(s || '0'));
  const submit = () =>
    a.run(async () => {
      const [pr, i, f] = numbers;
      if (
        pr === null ||
        i === null ||
        f === null ||
        safeMoney(BigInt(pr) + BigInt(i) + BigInt(f)) === 0
      )
        throw new Error('Periksa nominal pembayaran.');
      if (!wallet) throw new Error('Pilih dompet pembayaran.');
      if (charges && !category) throw new Error('Pilih kategori untuk bunga dan biaya.');
      if (!confirm) {
        setConfirm(true);
        return;
      }
      await save({
        type: 'payment',
        expectedUpdatedAt: version,
        value: {
          id: key,
          obligation_id: id,
          wallet_id: wallet,
          paid,
          principal: pr,
          interest: i,
          fee: f,
          category_id: charges ? category : null,
        },
      });
      back();
    });
  return (
    <Page title={p ? 'Edit pembayaran' : 'Catat pembayaran'} subtitle={o.title}>
      {confirm ? (
        <View style={ui.card}>
          <Text style={ui.title}>Konfirmasi pembayaran</Text>
          <Text style={ui.text}>
            {debt ? 'Dibayar dari ' : 'Diterima di '}
            {book.wallets.find((w) => w.id === wallet)?.name} ·{' '}
            {rp(safeMoney(numbers.reduce<bigint>((s, n) => s + BigInt(n ?? 0), 0n)))}
          </Text>
          <Text style={ui.muted}>
            Pokok {rp(numbers[0] ?? 0)} · Bunga {rp(numbers[1] ?? 0)} · Biaya {rp(numbers[2] ?? 0)}
          </Text>
          <Button label="Kembali ke formulir" onPress={() => setConfirm(false)} />
        </View>
      ) : (
        <>
          <View style={ui.card}>
            <Text style={ui.label}>Sisa pokok</Text>
            <Text style={ui.accent}>{rp(left)}</Text>
          </View>
          <Pick
            label="Dompet pembayaran"
            value={wallet}
            options={book.wallets
              .filter((w) => !w.archived || w.id === p?.wallet_id)
              .map((w) => ({ value: w.id, label: w.name }))}
            onChange={setWallet}
          />
          <Field label="Tanggal pembayaran" value={paid} onChange={setPaid} />
          <Field numeric label="Pokok dibayar (Rp)" value={principal} onChange={setPrincipal} />
          <Field numeric label="Bunga (Rp)" value={interest} onChange={setInterest} />
          <Field numeric label="Biaya (Rp)" value={fee} onChange={setFee} />
          {charges && (
            <Pick
              label="Kategori bunga dan biaya"
              value={category}
              options={book.categories
                .filter(
                  (c) =>
                    c.kind === (debt ? 'expense' : 'income') &&
                    (availableCategory(c, book.categories) || entry?.category_id === c.id),
                )
                .map((c) => ({ value: c.id, label: c.name }))}
              onChange={setCategory}
            />
          )}
        </>
      )}
      <Feedback message={a.error} />
      <Button
        primary
        label={confirm ? 'Konfirmasi pembayaran' : 'Tinjau pembayaran'}
        disabled={a.busy}
        onPress={submit}
      />
    </Page>
  );
}
