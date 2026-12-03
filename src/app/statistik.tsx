import { Text, View } from 'react-native';
import { useHome } from '../hooks/useHome';
import { Page, ui } from '../components/controls';
import { formatRupiah } from '../utils/rupiah';
export default function Stats() {
  const { summary } = useHome();
  return (
    <Page title="Statistik">
      <Text style={ui.label}>Pengeluaran berdasarkan kategori</Text>
      <Text style={ui.accent}>{formatRupiah(summary.expense)}</Text>
      {summary.categories.map((c) => (
        <View key={c.id} style={[ui.card, ui.row]}>
          <Text style={ui.text}>{c.name}</Text>
          <Text style={ui.text}>{formatRupiah(c.amount)}</Text>
        </View>
      ))}
      {!summary.expense && <Text style={ui.muted}>Belum ada pengeluaran.</Text>}
    </Page>
  );
}
