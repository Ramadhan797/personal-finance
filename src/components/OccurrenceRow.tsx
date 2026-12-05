import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { itemStatus, totalAmount, type ScheduleItem } from '../domain/scheduleView';
import { dateKey } from '../utils/jakarta';
import { formatRupiah as rp } from '../utils/rupiah';
import { Button, ui } from './controls';
export function OccurrenceRow({ item, link = false }: { item: ScheduleItem; link?: boolean }) {
  const { book, today } = useHome(),
    { event: e, rule: r } = item;
  const entry = e?.entry_id ? book.entries.find((t) => t.id === e.entry_id) : null,
    payment = e?.payment_id ? book.payments.find((p) => p.id === e.payment_id) : null;
  const actual = entry ? dateKey(entry.occurred_at) : payment?.paid,
    amount =
      entry?.amount ??
      (payment ? payment.principal + payment.interest + payment.fee : totalAmount(r));
  return (
    <View style={ui.card}>
      <Text style={ui.label}>
        {itemStatus(item, dateKey(today))} · {item.due}
      </Text>
      <Text style={ui.title}>{r.title}</Text>
      <Text style={ui.text}>{rp(amount)}</Text>
      {!!e?.reason && <Text style={ui.error}>{e.reason}</Text>}
      {actual && (
        <Text style={ui.muted}>
          {e?.recording === 'auto' ? 'Dicatat otomatis' : 'Dikonfirmasi manual'} · {actual}
        </Text>
      )}
      {e && ['review', 'pending', 'skipped'].includes(e.status) && (
        <Button
          label={e.status === 'skipped' ? 'Tinjau kembali' : 'Tinjau kejadian'}
          onPress={() => router.push({ pathname: '/kejadian', params: { id: e.id } })}
        />
      )}
      {e?.entry_id && e.status === 'recorded' && (
        <Button
          label="Lihat transaksi"
          onPress={() => router.push({ pathname: '/detail', params: { id: e.entry_id! } })}
        />
      )}
      {r.obligation_id && (
        <Button
          label={payment ? 'Riwayat pembayaran kewajiban' : 'Lihat kewajiban'}
          onPress={() =>
            router.push({
              pathname: '/kewajiban-detail',
              params: { id: r.obligation_id!, history: payment ? '1' : '' },
            })
          }
        />
      )}
      {link && (
        <Button
          label="Buka jadwal"
          onPress={() => router.push({ pathname: '/jadwal-detail', params: { id: r.schedule_id } })}
        />
      )}
    </View>
  );
}
