import { useState } from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Page, Button, ui } from '../components/controls';
import { ScreenSection } from '../components/ScreenSection';
import { ScheduleCard } from '../components/ScheduleCard';
import { useHome } from '../hooks/useHome';
import { latest } from '../domain/recurrence';
export default function Schedules() {
  const { book } = useHome(),
    { subscriptions } = useLocalSearchParams<{ subscriptions?: string }>(),
    [arch, setArch] = useState(false);
  const rows = book.schedules.filter(
    (s) =>
      (s.status === 'archived') === arch && (!subscriptions || latest(book, s.id)?.subscription),
  );
  return (
    <Page title={subscriptions ? 'Langganan saya' : 'Transaksi berulang'}>
      <Button
        primary
        label={subscriptions ? 'Tambah langganan' : 'Tambah jadwal'}
        onPress={() =>
          router.push({ pathname: '/jadwal-form', params: { subscription: subscriptions ?? '' } })
        }
      />
      <ScreenSection title="Jelajahi jadwal">
        <View style={ui.wrap}>
          <Button label="Kalender keuangan" onPress={() => router.push('/kalender')} />
          <Button label="Tagihan mendatang" onPress={() => router.push('/tagihan')} />
        </View>
        {!subscriptions && (
          <Button
            label="Langganan saya"
            onPress={() => router.push({ pathname: '/jadwal', params: { subscriptions: '1' } })}
          />
        )}
        <Button
          label={arch ? 'Tampilkan daftar aktif' : 'Lihat arsip'}
          onPress={() => setArch(!arch)}
        />
      </ScreenSection>
      {!rows.length && (
        <ScreenSection>
          <Text style={ui.label}>Belum ada jadwal pada daftar ini.</Text>
          {!arch && (
            <Text style={ui.muted}>Tambahkan jadwal untuk memantau kejadian berikutnya.</Text>
          )}
        </ScreenSection>
      )}
      {rows.map((s) => (
        <ScheduleCard key={s.id} schedule={s} link />
      ))}
    </Page>
  );
}
