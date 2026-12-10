import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { colors } from '../design/theme';
import { Button, ui } from './controls';
import type { Schedule } from '../types/recurring';
import { useHome } from '../hooks/useHome';
import { latest, dueAt } from '../domain/recurrence';
import {
  scheduleStatus,
  totalAmount,
  intervalText,
  estimated,
  kindLabels,
} from '../domain/scheduleView';
import { formatRupiah as rp } from '../utils/rupiah';
export const estimateText = (n: bigint) => 'Rp' + n.toLocaleString('id-ID');
export function ScheduleCard({
  schedule: s,
  link = false,
}: {
  schedule: Schedule;
  link?: boolean;
}) {
  const { book } = useHome(),
    r = latest(book, s.id)!,
    next = s.status === 'active' ? dueAt(r, r.cursor) : null;
  return (
    <View style={ui.card}>
      <Text style={ui.label}>
        {scheduleStatus(book, s)} · {r.subscription ? 'Langganan' : kindLabels[r.kind]}
      </Text>
      <Text style={ui.heading}>{r.title}</Text>
      <Text style={ui.accent}>{rp(totalAmount(r))}</Text>
      <Text style={ui.text}>
        {intervalText(r)} · {r.automatic ? 'Catat otomatis' : 'Konfirmasi manual'}
      </Text>
      <Text style={ui.muted}>
        {book.wallets.find((w) => w.id === r.wallet_id)?.name}
        {r.category_id ? ' · ' + book.categories.find((c) => c.id === r.category_id)?.name : ''}
      </Text>
      {next && (
        <View style={styles.next}>
          <Text style={ui.text}>Jatuh tempo berikutnya {next}</Text>
        </View>
      )}
      {!!r.subscription && (
        <Text style={ui.muted}>
          Estimasi {estimateText(estimated(r, true))}/bulan · {estimateText(estimated(r, false))}
          /tahun
        </Text>
      )}
      {link && (
        <Button
          label={'Detail ' + r.title}
          onPress={() => router.push({ pathname: '/jadwal-detail', params: { id: s.id } })}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  next: { padding: 10, borderRadius: 10, backgroundColor: colors.canvas },
});
