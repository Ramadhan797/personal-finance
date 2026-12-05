import { useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { Button, Page, ui } from '../components/controls';
import { periodText, scopeText } from '../components/BudgetCard';
import { BudgetTransactions } from '../components/BudgetTransactions';
import { previousPeriods, performance } from '../domain/budgets';
import { formatRupiah } from '../utils/rupiah';
export default function BudgetHistory() {
  const { id } = useLocalSearchParams<{ id: string }>(),
    { book, today } = useHome();
  const budget = book.budgets.find((b) => b.id === id);
  const [pages, setPages] = useState<number[]>([]);
  const periods = previousPeriods(book, id, pages.at(-1) ?? today, 7),
    rows = periods.slice(0, 6);
  return (
    <Page title="Riwayat anggaran" subtitle={budget?.name}>
      {!rows.length && <Text style={ui.muted}>Belum ada periode yang selesai.</Text>}
      {rows.map((p) => {
        const m = performance(book, p, today);
        const alerts = book.budget_alerts
          .filter((a) => a.budget_id === id && a.start === p.start)
          .sort((a, b) => a.threshold - b.threshold);
        return (
          <View style={ui.card} key={p.start}>
            <Text style={ui.title}>{periodText(p)}</Text>
            <Text style={ui.muted}>{scopeText(book, p.rule)}</Text>
            <Text style={ui.label}>Anggaran terpakai</Text>
            <Text style={ui.accent}>{formatRupiah(m.used)}</Text>
            <Text style={ui.text}>
              Batas {formatRupiah(m.amount)} · {m.percent.toLocaleString('id-ID')}%
            </Text>
            <Text style={m.over ? ui.error : ui.text}>
              {m.over ? 'Melebihi ' + formatRupiah(m.over) : 'Sisa ' + formatRupiah(m.remaining)}
            </Text>
            {!!alerts.length && (
              <Text style={ui.muted}>
                Peringatan tercatat: {alerts.map((a) => a.threshold + '%').join(', ')}.
              </Text>
            )}
            <BudgetTransactions period={p} />
          </View>
        );
      })}
      {!!pages.length && (
        <Button label="Periode lebih baru" onPress={() => setPages((p) => p.slice(0, -1))} />
      )}
      {periods.length > rows.length && (
        <Button
          label="Periode lebih lama"
          onPress={() => setPages((p) => [...p, rows.at(-1)!.start])}
        />
      )}
    </Page>
  );
}
