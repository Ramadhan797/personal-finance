import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { Button, Feedback, Page, ui, useAction } from '../components/controls';
import { BudgetCard } from '../components/BudgetCard';
import { currentPeriod, performance } from '../domain/budgets';
import { dateKey, DAY } from '../domain/analytics';
import { formatRupiah } from '../utils/rupiah';
export default function BudgetDetail() {
  const { id } = useLocalSearchParams<{ id: string }>(),
    { book, save, today } = useHome();
  const b = book.budgets.find((b) => b.id === id),
    p = currentPeriod(book, id, today);
  const { run, busy, error } = useAction();
  if (!b)
    return (
      <Page title="Detail anggaran">
        <Text style={ui.text}>Anggaran tidak ditemukan.</Text>
      </Page>
    );
  const m = p ? performance(book, p, today) : null;
  return (
    <Page title="Detail anggaran">
      <BudgetCard budget={b} period={p} />
      {m && p && (
        <>
          <View style={ui.card}>
            <Text style={ui.label}>Sisa anggaran</Text>
            <Text style={ui.accent}>{formatRupiah(m.remaining)}</Text>
            <Text style={ui.text}>
              {m.days} hari tersisa · {formatRupiah(m.daily)} per hari
            </Text>
            <Text style={ui.muted}>
              Perkiraan batas harian dari sisa anggaran. Saldo dompet ditampilkan di Beranda.
            </Text>
          </View>
          {!!m.reached.length && (
            <Text style={ui.muted}>
              Ambang peringatan tercapai: {m.reached.map((t) => t + '%').join(', ')}.
            </Text>
          )}
          <Button
            label="Transaksi periode ini"
            onPress={() =>
              router.push({
                pathname: '/riwayat',
                params: {
                  from: dateKey(p.start),
                  to: dateKey(p.end - DAY),
                  wallet: p.rule.wallet_id ?? '',
                  category: p.rule.category_id ?? '',
                  kind: 'expense',
                  tree: '1',
                },
              })
            }
          />
        </>
      )}
      {!b.archived && (
        <Button
          primary
          label="Ubah anggaran"
          onPress={() => router.push({ pathname: '/anggaran-form', params: { id } })}
        />
      )}
      <Button
        label={b.archived ? 'Pulihkan anggaran' : 'Arsipkan anggaran'}
        disabled={busy}
        onPress={() =>
          run(async () => {
            await save({
              type: 'budget-archive',
              id,
              archived: !b.archived,
              expectedUpdatedAt: b.updated_at,
            });
          })
        }
      />
      <Feedback message={error} />
    </Page>
  );
}
