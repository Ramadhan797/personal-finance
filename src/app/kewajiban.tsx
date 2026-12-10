import { useState } from 'react';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { MetricRows, ScreenSection } from '../components/ScreenSection';
import { Page, Button, ui } from '../components/controls';
import { useHome } from '../hooks/useHome';
import { debtStatus, outstanding } from '../domain/obligations';
import { formatRupiah as rp } from '../utils/rupiah';
export default function Obligations() {
  const { book, today, summary } = useHome(),
    [arch, setArch] = useState(false);
  const rows = book.obligations.filter((o) => !!o.archived === arch);
  return (
    <Page title="Utang & piutang">
      <ScreenSection title="Pokok tersisa">
        <Text style={ui.title}>Utang {rp(summary.debts)}</Text>
        <Text style={ui.title}>Piutang {rp(summary.receivables)}</Text>
      </ScreenSection>
      <View style={ui.wrap}>
        {(['debt', 'receivable'] as const).map((kind) => (
          <Button
            primary
            key={kind}
            label={kind === 'debt' ? 'Tambah utang' : 'Tambah piutang'}
            onPress={() => router.push({ pathname: '/kewajiban-form', params: { kind } })}
          />
        ))}
      </View>
      <Button label={arch ? 'Tampilkan aktif' : 'Lihat arsip'} onPress={() => setArch(!arch)} />
      {!rows.length && (
        <ScreenSection>
          <Text style={ui.muted}>Belum ada catatan pada daftar ini.</Text>
        </ScreenSection>
      )}
      {rows.map((o) => (
        <ScreenSection key={o.id}>
          <Text style={ui.label}>
            {o.kind === 'debt' ? 'Utang' : 'Piutang'} · {debtStatus(book, o, today)}
          </Text>
          <Text style={ui.title}>{o.title}</Text>
          <Text style={ui.muted}>{o.party}</Text>
          <MetricRows rows={[{ label: 'Sisa pokok', value: rp(outstanding(book, o)) }]} />
          <Button
            label={'Detail ' + o.title}
            onPress={() => router.push({ pathname: '/kewajiban-detail', params: { id: o.id } })}
          />
        </ScreenSection>
      ))}
    </Page>
  );
}
