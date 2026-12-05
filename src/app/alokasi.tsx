import { useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import { useHome } from '../hooks/useHome';
import { Page, Button, Field, Feedback, Pick, back, ui, useAction } from '../components/controls';
import { funds, reserved } from '../domain/savings';
import { parseRupiah, formatRupiah as rp } from '../utils/rupiah';
export default function Allocate() {
  const { id, release } = useLocalSearchParams<{ id: string; release?: string }>(),
    { book, summary, save } = useHome(),
    g = book.goals.find((g) => g.id === id);
  const wallets = book.wallets.filter((w) =>
    release ? reserved(book, id, w.id) > 0 : !w.archived,
  );
  const [wallet, setWallet] = useState(
      wallets.find((w) => w.id === g?.wallet_id)?.id ?? wallets[0]?.id ?? '',
    ),
    [amount, setAmount] = useState(''),
    [key] = useState(randomUUID),
    a = useAction();
  return (
    <Page title={release ? 'Tarik alokasi' : 'Tambah alokasi'} subtitle={g?.name}>
      <Pick
        label="Dompet sumber"
        value={wallet}
        options={wallets.map((w) => ({ value: w.id, label: w.name }))}
        onChange={setWallet}
      />
      <View style={ui.card}>
        <Text style={ui.label}>
          {release ? 'Dialokasikan untuk target ini' : 'Dana bebas dompet'}
        </Text>
        <Text style={ui.accent}>
          {rp(
            release
              ? reserved(book, id, wallet)
              : funds(book, summary.balances.get(wallet) ?? 0, wallet).free,
          )}
        </Text>
        <Text style={ui.muted}>Alokasi menyisihkan saldo yang sudah ada di dompet.</Text>
      </View>
      <Field label="Nominal (Rp)" numeric value={amount} onChange={setAmount} />
      <Feedback message={a.error} />
      <Button
        primary
        label={release ? 'Konfirmasi penarikan' : 'Konfirmasi alokasi'}
        disabled={a.busy || !wallet}
        onPress={() =>
          a.run(async () => {
            const n = parseRupiah(amount);
            if (!n) throw new Error('Isi nominal positif.');
            await save({
              type: 'allocation',
              value: { id: key, goal_id: id, wallet_id: wallet, delta: release ? -n : n },
            });
            back();
          })
        }
      />
    </Page>
  );
}
