import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { Page, Button, ui, Feedback, useAction, back } from '../components/controls';
import { movementLabels } from '../domain/catalog';
import { formatRupiah } from '../utils/rupiah';
import { colors, type, space } from '../design/theme';
import { FrostedCard } from '../components/HomeCards';
import { jakartaInput } from '../utils/jakarta';
export function TransactionDetail({ id }: { id: string }) {
  const { book, save } = useHome(),
    entry = book.entries.find((t) => t.id === id && !t.archived);
  const [confirm, setConfirm] = useState(false),
    action = useAction();
  if (!entry)
    return (
      <Page title="Detail transaksi" largeTitle>
        <View style={ui.card}>
          <Text style={ui.title}>Transaksi tidak tersedia.</Text>
        </View>
      </Page>
    );
  const wallet = (id: string) => book.wallets.find((w) => w.id === id)?.name;
  const linked = book.payments.find((p) => p.entry_id === id);
  const metadata = [
    [entry.kind === 'transfer' ? 'Dompet asal' : 'Dompet', wallet(entry.wallet_id)],
    ['Dompet tujuan', entry.target_id && wallet(entry.target_id)],
    ['Kategori', book.categories.find((c) => c.id === entry.category_id)?.name],
    ['Waktu', jakartaInput(entry.occurred_at) + ' WIB'],
    ['Catatan', entry.notes],
  ];
  return (
    <Page title="Detail transaksi" largeTitle>
      <FrostedCard>
        <Text style={ui.label}>{movementLabels[entry.kind]}</Text>
        <Text style={styles.amount}>{formatRupiah(entry.amount)}</Text>
        <Text style={ui.title}>{entry.title}</Text>
      </FrostedCard>
      <View style={ui.card}>
        {metadata
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <View key={k} style={styles.metadata}>
              <Text style={ui.label}>{k}</Text>
              <Text style={ui.text}>{v}</Text>
            </View>
          ))}
      </View>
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
              <Text accessibilityRole="header" style={ui.title}>
                Konfirmasi penghapusan
              </Text>
              <Text style={ui.text}>Hapus transaksi ini? Saldo dompet akan dihitung kembali.</Text>
              <Button
                label={action.busy ? 'Menghapus…' : 'Ya, hapus transaksi'}
                danger
                disabled={action.busy}
                onPress={() =>
                  action.run(async () => {
                    await save({ type: 'archive', table: 'entries', id, archived: true });
                    back();
                  })
                }
              />
              <Button label="Batal" disabled={action.busy} onPress={() => setConfirm(false)} />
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

const styles = StyleSheet.create({
  amount: { color: colors.text, ...type.hero },
  metadata: {
    gap: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
    paddingBottom: space.sm,
  },
});
