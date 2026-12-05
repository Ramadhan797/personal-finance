import { useState } from 'react';
import { Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Feedback, Page, ui, useAction } from '../components/controls';
import { ScheduleCard } from '../components/ScheduleCard';
import { useHome } from '../hooks/useHome';
import { latest, hasDue } from '../domain/recurrence';
import { OccurrenceRow } from '../components/OccurrenceRow';
import { dateKey } from '../utils/jakarta';
export default function Detail() {
  const { id, history } = useLocalSearchParams<{ id: string; history?: string }>(),
    { book, save, today } = useHome(),
    a = useAction();
  const [limit, setLimit] = useState(20);
  const s = book.schedules.find((s) => s.id === id),
    r = latest(book, id);
  if (!s || !r)
    return (
      <Page title="Detail jadwal">
        <Text style={ui.text}>Jadwal tidak ditemukan.</Text>
      </Page>
    );
  const rows = book.occurrences
    .filter((e) => e.schedule_id === id)
    .sort((a, b) => b.due.localeCompare(a.due));
  const status = (status: typeof s.status) =>
    a.run(() => save({ type: 'schedule-status', id, status, expected: s.updated_at }));
  return (
    <Page title={history ? 'Riwayat pembayaran terjadwal' : 'Detail jadwal'}>
      {!history && (
        <>
          <ScheduleCard schedule={s} />
          <Text style={ui.muted}>
            Mulai {r.anchor}
            {r.ends ? ' · Sampai ' + r.ends : ''} · Pengingat {r.lead} hari sebelumnya
          </Text>
          {!!r.notes && <Text style={ui.text}>{r.notes}</Text>}
          {s.status === 'active' && (
            <Button
              primary
              label="Edit jadwal"
              onPress={() => router.push({ pathname: '/jadwal-form', params: { id } })}
            />
          )}
          <Button
            label={s.status === 'active' ? 'Jeda jadwal' : 'Aktifkan kembali'}
            disabled={a.busy}
            onPress={() => status(s.status === 'active' ? 'paused' : 'active')}
          />
          {s.status !== 'archived' && (
            <Button label="Arsipkan jadwal" disabled={a.busy} onPress={() => status('archived')} />
          )}
          <Button
            label="Riwayat pembayaran terjadwal"
            onPress={() =>
              router.push({ pathname: '/jadwal-detail', params: { id, history: '1' } })
            }
          />
        </>
      )}
      {hasDue(book, dateKey(today)) && (
        <Button
          label="Proses hingga 16 jatuh tempo"
          disabled={a.busy}
          onPress={() => a.run(() => save({ type: 'schedule-run' }))}
        />
      )}
      {!rows.length && history && <Text style={ui.muted}>Belum ada kejadian.</Text>}
      {rows.slice(0, history ? limit : 3).map((event) => (
        <OccurrenceRow
          key={event.id}
          item={{
            id: event.id,
            event,
            due: event.due,
            rule: book.schedule_rules.find((r) => r.id === event.rule_id)!,
          }}
        />
      ))}
      {history && rows.length > limit && (
        <Button label="Tampilkan lebih banyak" onPress={() => setLimit(limit + 20)} />
      )}
      <Feedback message={a.error} />
    </Page>
  );
}
