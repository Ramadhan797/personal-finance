import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { Page, Button, Feedback, ui, useAction } from '../components/controls';
import { GoalCard } from '../components/GoalCard';
import { funds, reserved } from '../domain/savings';
import { formatRupiah as rp } from '../utils/rupiah';
import { jakartaInput } from '../utils/jakarta';
export default function GoalDetail() {
  const { id, history } = useLocalSearchParams<{ id: string; history?: string }>(),
    { book, summary, save } = useHome(),
    a = useAction();
  const g = book.goals.find((g) => g.id === id),
    rows = book.allocations
      .filter((r) => r.goal_id === id)
      .sort((a, b) => b.created_at - a.created_at);
  if (!g)
    return (
      <Page title="Detail target">
        <Text style={ui.text}>Target tidak ditemukan.</Text>
      </Page>
    );
  if (history)
    return (
      <Page title="Riwayat tabungan" subtitle={g.name}>
        {!rows.length && <Text style={ui.muted}>Belum ada alokasi.</Text>}
        {rows.map((r) => (
          <View key={r.id} style={ui.card}>
            <Text style={ui.label}>
              {r.delta > 0 ? 'Alokasi' : 'Penarikan'} ·{' '}
              {book.wallets.find((w) => w.id === r.wallet_id)?.name}
            </Text>
            <Text style={ui.title}>{rp(Math.abs(r.delta))}</Text>
            <Text style={ui.muted}>{jakartaInput(r.created_at)} WIB</Text>
          </View>
        ))}
      </Page>
    );
  return (
    <Page title="Detail target">
      <GoalCard goal={g} />
      {!!g.description && <Text style={ui.text}>{g.description}</Text>}
      {book.wallets.map((w) => {
        const sum = reserved(book, id, w.id),
          gap = funds(book, summary.balances.get(w.id)!, w.id).shortfall;
        return sum > 0 ? (
          <View key={w.id} style={ui.card}>
            <Text style={ui.text}>
              {w.name} · {rp(sum)}
            </Text>
            {gap > 0 && <Text style={ui.error}>Kekurangan alokasi dompet {rp(gap)}</Text>}
          </View>
        ) : null;
      })}
      {!g.archived && (
        <Button
          primary
          label="Tambah alokasi"
          onPress={() => router.push({ pathname: '/alokasi', params: { id } })}
        />
      )}
      {reserved(book, id) > 0 && (
        <Button
          label="Tarik alokasi"
          onPress={() => router.push({ pathname: '/alokasi', params: { id, release: '1' } })}
        />
      )}
      <Button
        label="Riwayat tabungan"
        onPress={() => router.push({ pathname: '/target-detail', params: { id, history: '1' } })}
      />
      {!g.archived && (
        <Button
          label="Edit target"
          onPress={() => router.push({ pathname: '/target-form', params: { id } })}
        />
      )}
      <Button
        disabled={a.busy}
        label={g.archived ? 'Pulihkan target' : 'Arsipkan target'}
        onPress={() =>
          a.run(async () => {
            await save({
              type: 'goal-status',
              id,
              archived: !g.archived,
              expectedUpdatedAt: g.updated_at,
            });
          })
        }
      />
      <Feedback message={a.error} />
    </Page>
  );
}
