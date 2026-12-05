import { useState } from 'react';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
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
      <View style={ui.card}>
        <Text style={ui.label}>Pokok tersisa</Text>
        <Text style={ui.title}>Utang {rp(summary.debts)}</Text>
        <Text style={ui.title}>Piutang {rp(summary.receivables)}</Text>
      </View>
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
      {!rows.length && <Text style={ui.muted}>Belum ada catatan pada daftar ini.</Text>}
      {rows.map((o) => (
        <View key={o.id} style={ui.card}>
          <Text style={ui.label}>
            {o.kind === 'debt' ? 'Utang' : 'Piutang'} · {debtStatus(book, o, today)}
          </Text>
          <Text style={ui.title}>{o.title}</Text>
          <Text style={ui.text}>
            {o.party} · {rp(outstanding(book, o))}
          </Text>
          <Button
            label={'Detail ' + o.title}
            onPress={() => router.push({ pathname: '/kewajiban-detail', params: { id: o.id } })}
          />
        </View>
      ))}
    </Page>
  );
}
