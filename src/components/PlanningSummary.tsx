import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { funds } from '../domain/savings';
import { formatRupiah as rp } from '../utils/rupiah';
import { Button, ui } from './controls';
export function PlanningSummary() {
  const { book, summary } = useHome();
  const totals = funds(book, summary.balance);
  return (
    <View style={ui.card}>
      <Text style={ui.title}>Perencanaan</Text>
      <Text style={ui.text}>Saldo dompet {rp(summary.balance)}</Text>
      <Text style={ui.text}>
        Dialokasikan {rp(totals.allocated)} · Bebas {rp(totals.free)}
      </Text>
      {book.wallets.map((w) => {
        const gap = funds(book, summary.balances.get(w.id)!, w.id).shortfall;
        return gap > 0 ? (
          <Text key={w.id} style={ui.error}>
            {w.name} kekurangan {rp(gap)} untuk menutup alokasi.
          </Text>
        ) : null;
      })}
      <Text style={ui.text}>
        Utang {rp(summary.debts)} · Piutang {rp(summary.receivables)}
      </Text>
      <Button label="Utang & piutang" onPress={() => router.push('/kewajiban')} />
      <Button label="Target tabungan" onPress={() => router.push('/target')} />
    </View>
  );
}
