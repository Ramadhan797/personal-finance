import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { Button, ui } from './controls';
import { upcoming, itemStatus, estimated, scheduleStatus, labels } from '../domain/scheduleView';
import { latest } from '../domain/recurrence';
import { dateKey } from '../utils/jakarta';
import { estimateText } from './ScheduleCard';
export function UpcomingSummary() {
  const { book, today } = useHome(),
    day = dateKey(today),
    items = upcoming(book, day);
  const cost = book.schedules.reduce((n, s) => {
    const r = latest(book, s.id)!;
    return s.status === 'active' && r.subscription && scheduleStatus(book, s) !== labels.completed
      ? n + estimated(r, true)
      : n;
  }, 0n);
  return (
    <View style={ui.card}>
      <Text style={ui.title}>Agenda keuangan</Text>
      {items.slice(0, 3).map((x) => (
        <Text key={x.id} style={ui.text}>
          {x.due} · {x.rule.title} · {itemStatus(x, day)}
        </Text>
      ))}
      {!items.length && <Text style={ui.muted}>Belum ada pengingat jatuh tempo.</Text>}
      {cost > 0n && (
        <Text style={ui.muted}>Estimasi langganan aktif {estimateText(cost)}/bulan</Text>
      )}
      <Button label="Transaksi berulang" onPress={() => router.push('/jadwal')} />
    </View>
  );
}
