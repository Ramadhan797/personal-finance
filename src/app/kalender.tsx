import { useMemo, useState } from 'react';
import { Text, View, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Page, Button, ui } from '../components/controls';
import { OccurrenceRow } from '../components/OccurrenceRow';
import { useHome } from '../hooks/useHome';
import { calendar, monthStart } from '../domain/financialCalendar';
import { dateKey } from '../utils/jakarta';
import { colors } from '../design/theme';
import { formatDate } from '../localization/id';
import { midnight, hasDue } from '../domain/recurrence';
export default function Calendar() {
  const { book, today } = useHome(),
    [day, setDay] = useState(dateKey(today)),
    month = day.slice(0, 7);
  const { start, end, items, obligations } = useMemo(
    () => calendar(book, month + '-01'),
    [book, month],
  );
  const counts = new Map<string, number>();
  for (const d of [...items.map((i) => i.due), ...obligations.map((o) => o.due!)])
    counts.set(d, (counts.get(d) ?? 0) + 1);
  const empty = (new Date(start + 'T00:00:00Z').getUTCDay() + 6) % 7;
  const selected = items.filter((i) => i.due === day),
    owed = obligations.filter((o) => o.due === day);
  return (
    <Page title="Kalender keuangan">
      <View style={ui.row}>
        <Button label="Sebelumnya" onPress={() => setDay(monthStart(day, -1))} />
        <Button label="Hari ini" onPress={() => setDay(dateKey(today))} />
        <Button label="Berikutnya" onPress={() => setDay(monthStart(day, 1))} />
      </View>
      <View style={ui.card}>
        <Text style={ui.heading}>
          {new Intl.DateTimeFormat('id-ID', {
            month: 'long',
            year: 'numeric',
            timeZone: 'Asia/Jakarta',
          }).format(midnight(start))}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((w) => (
            <Text key={w} style={[ui.label, { width: '14.28%', textAlign: 'center' }]}>
              {w}
            </Text>
          ))}
          {Array.from({ length: empty }, (_, i) => (
            <View key={'blank' + i} style={{ width: '14.28%' }} />
          ))}
          {Array.from({ length: Number(end.slice(8)) }, (_, i) => {
            const d = month + '-' + String(i + 1).padStart(2, '0'),
              count = counts.get(d) ?? 0;
            return (
              <Pressable
                key={d}
                accessibilityRole="button"
                accessibilityLabel={d + ' · ' + count + ' agenda'}
                accessibilityState={{ selected: d === day }}
                onPress={() => setDay(d)}
                style={{
                  width: '14.28%',
                  minHeight: 44,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 10,
                  backgroundColor: d === day ? colors.panel : undefined,
                }}
              >
                <Text style={[ui.text, { color: d === day ? colors.gold : colors.text }]}>
                  {i + 1}
                </Text>
                <View
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: 3,
                    backgroundColor: count ? colors.gold : 'transparent',
                  }}
                />
              </Pressable>
            );
          })}
        </View>
      </View>
      <Text style={ui.title}>{formatDate(midnight(day))}</Text>
      {!selected.length && !owed.length && (
        <Text style={ui.muted}>Tidak ada agenda pada tanggal ini.</Text>
      )}
      {selected.map((item) => (
        <OccurrenceRow key={item.id} item={item} link />
      ))}
      {owed.map((o) => (
        <View key={o.id} style={ui.card}>
          <Text style={ui.label}>
            Jatuh tempo {o.kind === 'debt' ? 'utang' : 'piutang'}
            {day < dateKey(today) ? ' · Terlambat' : ''}
          </Text>
          <Text style={ui.title}>{o.title}</Text>
          <Button
            label="Lihat kewajiban"
            onPress={() => router.push({ pathname: '/kewajiban-detail', params: { id: o.id } })}
          />
        </View>
      ))}
      {hasDue(book, dateKey(today)) && (
        <Button label="Tinjau antrean jatuh tempo" onPress={() => router.push('/tagihan')} />
      )}
    </Page>
  );
}
