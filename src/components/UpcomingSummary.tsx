import { Text } from 'react-native';
import { router } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { ui } from './controls';
import { HomeRow, HomeSection } from './HomeRows';
import { EmptyState } from './HomeCards';
import { upcoming, itemStatus, estimated, kindLabels, totalAmount } from '../domain/scheduleView';
import { formatRupiah as rp } from '../utils/rupiah';
import { dueAt, indexFrom, latest } from '../domain/recurrence';
import { dateKey } from '../utils/jakarta';
import { estimateText } from './ScheduleCard';
export function UpcomingSummary() {
  const { book, today } = useHome(),
    day = dateKey(today),
    items = upcoming(book, day);
  const cost = book.schedules.reduce((n, s) => {
    const r = latest(book, s.id)!;
    return s.status === 'active' &&
      r.subscription &&
      dueAt(r, indexFrom(r, day > r.effective ? day : r.effective))
      ? n + estimated(r, true)
      : n;
  }, 0n);
  return (
    <HomeSection title="Agenda keuangan">
      {items.slice(0, 3).map((x) => (
        <HomeRow
          key={x.id}
          icon="calendar"
          title={x.rule.title}
          caption={x.due + ' · ' + kindLabels[x.rule.kind] + ' · ' + itemStatus(x, day)}
          value={rp(totalAmount(x.rule))}
        />
      ))}
      {!items.length && <EmptyState title="Belum ada pengingat jatuh tempo." />}
      {cost > 0n && (
        <Text style={ui.muted}>Estimasi langganan aktif {estimateText(cost)}/bulan</Text>
      )}
      <HomeRow icon="calendar" title="Kalender keuangan" onPress={() => router.push('/kalender')} />
      <HomeRow icon="bill" title="Tagihan mendatang" onPress={() => router.push('/tagihan')} />
      <HomeRow icon="transfer" title="Transaksi berulang" onPress={() => router.push('/jadwal')} />
    </HomeSection>
  );
}
