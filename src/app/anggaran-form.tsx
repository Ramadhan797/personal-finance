import { useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import { useHome } from '../hooks/useHome';
import { back, Button, Feedback, Field, Page, Pick, ui, useAction } from '../components/controls';
import { availableCategory } from '../domain/catalog';
import { cadences, currentPeriod, latestRule, thresholds } from '../domain/budgets';
import { dateKey, DAY } from '../domain/analytics';
import type { Cadence } from '../types/budget';
import { parseRupiah } from '../utils/rupiah';
export default function BudgetForm() {
  const { id } = useLocalSearchParams<{ id?: string }>(),
    { book, today, save } = useHome();
  const old = book.budgets.find((b) => b.id === id),
    rule = id ? latestRule(book, id) : undefined;
  const p = id ? currentPeriod(book, id, today) : null;
  const [version] = useState(old?.updated_at),
    [key] = useState(() => id ?? randomUUID());
  const [name, setName] = useState(old?.name ?? ''),
    [amount, setAmount] = useState(rule?.amount.toLocaleString('id-ID') ?? '');
  const [cadence, setCadence] = useState<Cadence>(rule?.cadence ?? 'month');
  const [cat, setCat] = useState(rule?.category_id ?? ''),
    [wallet, setWallet] = useState(rule?.wallet_id ?? '');
  const start = p?.start ?? Math.max(today, rule?.start ?? today);
  const [from, setFrom] = useState(dateKey(start)),
    [to, setTo] = useState(dateKey(start + ((rule?.days ?? 1) - 1) * DAY));
  const [renew, setRenew] = useState(rule ? !!rule.renew : true),
    [warnings, setWarnings] = useState(rule?.warnings ?? 15);
  const { run, error, busy } = useAction();
  if (id && (!old || old.archived))
    return (
      <Page title="Ubah anggaran">
        <Text style={ui.text}>Anggaran tidak tersedia untuk diubah.</Text>
      </Page>
    );
  return (
    <Page title={id ? 'Ubah anggaran' : 'Tambah anggaran'}>
      <Field
        label="Nama anggaran"
        value={name}
        onChange={setName}
        placeholder="Misalnya Makan bulanan"
      />
      <Field
        numeric
        label="Batas anggaran (Rp)"
        value={amount}
        onChange={setAmount}
        placeholder="1.000.000"
      />
      <Pick
        label="Kategori pengeluaran"
        value={cat}
        onChange={setCat}
        options={[
          { value: '', label: 'Semua kategori' },
          ...book.categories
            .filter(
              (c) =>
                c.kind === 'expense' && (availableCategory(c, book.categories) || c.id === cat),
            )
            .map((c) => ({
              value: c.id,
              label:
                (book.categories.find((x) => x.id === c.parent_id)?.name ?? '') +
                (c.parent_id ? ' › ' : '') +
                c.name,
            })),
        ]}
      />
      <Pick
        label="Cakupan dompet"
        value={wallet}
        onChange={setWallet}
        options={[
          { value: '', label: 'Semua dompet' },
          ...book.wallets
            .filter((w) => !w.archived || w.id === wallet)
            .map((w) => ({ value: w.id, label: w.name })),
        ]}
      />
      <Pick
        label="Periode anggaran"
        value={cadence}
        onChange={(v) => setCadence(v as Cadence)}
        options={Object.entries(cadences).map(([value, label]) => ({ value, label }))}
      />
      {cadence === 'custom' && (
        <>
          <Field label="Mulai (YYYY-MM-DD)" value={from} onChange={setFrom} />
          <Field label="Sampai (YYYY-MM-DD)" value={to} onChange={setTo} />
        </>
      )}
      <Pick
        label="Perpanjangan otomatis"
        value={renew ? '1' : '0'}
        onChange={(v) => setRenew(v === '1')}
        options={[
          { value: '1', label: 'Aktif' },
          { value: '0', label: 'Sekali saja' },
        ]}
      />
      <Text style={ui.label}>Peringatan penggunaan</Text>
      <View style={ui.wrap}>
        {thresholds.map((t, i) => (
          <Button
            key={t}
            label={t + '%' + (warnings & (1 << i) ? ' ✓' : '')}
            primary={!!(warnings & (1 << i))}
            onPress={() => setWarnings((w) => w ^ (1 << i))}
          />
        ))}
      </View>
      <Feedback message={error} />
      <Button
        primary
        label="Simpan anggaran"
        disabled={busy}
        onPress={() =>
          run(async () => {
            const n = parseRupiah(amount);
            if (!n) throw new Error('Isi batas anggaran dengan rupiah bulat positif.');
            await save({
              type: 'budget',
              expectedUpdatedAt: version,
              value: {
                id: key,
                name,
                amount: n,
                category_id: cat || null,
                wallet_id: wallet || null,
                cadence,
                renew,
                warnings,
                from,
                to,
              },
            });
            back();
          })
        }
      />
    </Page>
  );
}
