import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { Page, Button, Field, Pick, Feedback, ui, useAction, back } from '../components/controls';
import { useHome } from '../hooks/useHome';
import { dateKey } from '../domain/analytics';
import { formatRupiah as rp, parseRupiah } from '../utils/rupiah';
export default function ObligationForm() {
  const { book, save, today } = useHome(),
    p = useLocalSearchParams<{ id?: string; kind?: string }>(),
    old = book.obligations.find((o) => o.id === p.id);
  const kind = old?.kind ?? (p.kind === 'receivable' ? 'receivable' : 'debt'),
    debt = kind === 'debt';
  const [id] = useState(() => p.id ?? randomUUID()),
    [version] = useState(old?.updated_at);
  const [title, setTitle] = useState(old?.title ?? ''),
    [party, setParty] = useState(old?.party ?? ''),
    [amount, setAmount] = useState(String(old?.principal ?? '')),
    [installment, setInstallment] = useState(String(old?.installment || '')),
    [opened, setOpened] = useState(old?.opened ?? dateKey(today)),
    [due, setDue] = useState(old?.due ?? ''),
    [notes, setNotes] = useState(old?.notes ?? ''),
    [wallet, setWallet] = useState(old?.wallet_id ?? ''),
    [confirm, setConfirm] = useState(false);
  const a = useAction();
  const principal = parseRupiah(amount),
    n = parseRupiah(installment || '0');
  const submit = () =>
    a.run(async () => {
      if (!principal || n === null) throw new Error('Periksa nominal pokok dan cicilan.');
      if (!old && wallet && !confirm) {
        setConfirm(true);
        return;
      }
      await save({
        type: 'obligation',
        confirmWallet: !!wallet && confirm,
        expectedUpdatedAt: version,
        value: {
          id,
          kind,
          title,
          party,
          principal,
          installment: n,
          opened,
          due: due.trim() || null,
          notes,
          wallet_id: wallet || null,
        },
      });
      back();
    });
  if (p.id && (!old || old.archived))
    return (
      <Page title="Edit catatan">
        <Text style={ui.text}>Catatan tidak tersedia.</Text>
      </Page>
    );
  return (
    <Page title={(old ? 'Edit ' : 'Tambah ') + (debt ? 'utang' : 'piutang')}>
      {confirm ? (
        <View style={ui.card}>
          <Text style={ui.title}>Konfirmasi pencairan</Text>
          <Text style={ui.text}>
            {book.wallets.find((w) => w.id === wallet)?.name} akan{' '}
            {debt ? 'bertambah' : 'berkurang'} {rp(principal ?? 0)}.
          </Text>
          <Button label="Kembali ke formulir" onPress={() => setConfirm(false)} />
        </View>
      ) : (
        <>
          <Field label="Judul" value={title} onChange={setTitle} />
          <Field
            label={debt ? 'Nama pemberi pinjaman' : 'Nama peminjam'}
            value={party}
            onChange={setParty}
          />
          {old ? (
            <Text style={ui.text}>
              Pokok awal {rp(old.principal)} · {old.opened}
            </Text>
          ) : (
            <>
              <Field label="Pokok awal (Rp)" numeric value={amount} onChange={setAmount} />
              <Field label="Tanggal mulai" value={opened} onChange={setOpened} />
              <Pick
                label="Pencairan pokok"
                value={wallet}
                onChange={setWallet}
                options={[
                  { value: '', label: 'Catatan lama · tanpa mutasi' },
                  ...book.wallets
                    .filter((w) => !w.archived)
                    .map((w) => ({
                      value: w.id,
                      label: (debt ? 'Terima di ' : 'Salurkan dari ') + w.name,
                    })),
                ]}
              />
            </>
          )}
          <Field
            label="Jatuh tempo (opsional)"
            placeholder="YYYY-MM-DD"
            value={due}
            onChange={setDue}
          />
          <Field label="Cicilan acuan (Rp)" numeric value={installment} onChange={setInstallment} />
          <Field label="Catatan" value={notes} onChange={setNotes} />
        </>
      )}
      <Feedback message={a.error} />
      <Button
        primary
        disabled={a.busy}
        label={confirm ? 'Konfirmasi pencairan' : old ? 'Simpan perubahan' : 'Simpan catatan'}
        onPress={submit}
      />
    </Page>
  );
}
