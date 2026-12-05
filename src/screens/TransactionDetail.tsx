import { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { Page, Button, ui, Feedback, useAction, back } from '../components/controls';
import { movementLabels } from '../domain/catalog';
import { formatRupiah } from '../utils/rupiah';
import { jakartaInput } from '../utils/jakarta';
export function TransactionDetail({ id }: { id: string }) {
  const { book, save } = useHome(),
    entry = book.entries.find((t) => t.id === id && !t.archived);
  const [confirm, setConfirm] = useState(false),
    action = useAction();
  if (!entry)
    return (
      <Page title="Detail transaksi">
        <Text style={ui.text}>Transaksi tidak tersedia.</Text>
      </Page>
    );
  const wallet = (id: string) => book.wallets.find((w) => w.id === id)?.name;
  const linked = book.payments.find((p) => p.entry_id === id);
  const metadata = [
    ['Dompet', wallet(entry.wallet_id)],
    ['Dompet tujuan', entry.target_id && wallet(entry.target_id)],
    ['Kategori', book.categories.find((c) => c.id === entry.category_id)?.name],
    ['Waktu', jakartaInput(entry.occurred_at) + ' WIB'],
    ['Catatan', entry.notes],
  ];
  return (
    <Page title="Detail transaksi">
      <View style={ui.card}>
        <Text style={ui.label}>{movementLabels[entry.kind]}</Text>
        <Text style={ui.accent}>{formatRupiah(entry.amount)}</Text>
        <Text style={ui.title}>{entry.title}</Text>
      </View>
      {metadata
        .filter(([, v]) => v)
        .map(([k, v]) => (
          <View key={k} style={ui.field}>
            <Text style={ui.label}>{k}</Text>
            <Text style={ui.text}>{v}</Text>
          </View>
        ))}
      {linked ? (
        <Button
          label="Lihat pembayaran terkait"
          onPress={() =>
            router.push({
              pathname: '/kewajiban-detail',
              params: { id: linked.obligation_id, history: '1' },
            })
          }
        />
      ) : (
        <>
          <Button
            label="Edit transaksi"
            primary
            onPress={() => router.push({ pathname: '/transaksi', params: { id } })}
          />
          {confirm ? (
            <View style={ui.card}>
              <Text style={ui.text}>Hapus transaksi ini? Saldo dompet akan dihitung kembali.</Text>
              <Button
                label="Ya, hapus transaksi"
                danger
                disabled={action.busy}
                onPress={() =>
                  action.run(async () => {
                    await save({ type: 'archive', table: 'entries', id, archived: true });
                    back();
                  })
                }
              />
              <Button label="Batal" onPress={() => setConfirm(false)} />
            </View>
          ) : (
            <Button danger label="Hapus transaksi" onPress={() => setConfirm(true)} />
          )}
        </>
      )}
      <Feedback message={action.error} />
    </Page>
  );
}
