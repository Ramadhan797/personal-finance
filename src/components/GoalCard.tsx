import { Text, View } from 'react-native';
import type { Goal } from '../types/planning';
import { useHome } from '../hooks/useHome';
import { goalStats } from '../domain/savings';
import { formatRupiah as rp } from '../utils/rupiah';
import { ProgressMeter } from './ProgressMeter';
import { ui } from './controls';
export const priorities = { low: 'Rendah', normal: 'Sedang', high: 'Tinggi' };
export function GoalCard({ goal: g }: { goal: Goal }) {
  const { book, today } = useHome(),
    s = goalStats(book, g, today);
  return (
    <View style={[ui.card, { borderLeftWidth: 4, borderLeftColor: g.color }]}>
      <Text style={ui.label}>
        {s.status} · Prioritas {priorities[g.priority].toLowerCase()}
      </Text>
      <Text style={ui.heading}>
        {g.icon}　{g.name}
      </Text>
      <Text style={ui.accent}>{rp(s.saved)}</Text>
      <Text style={ui.muted}>
        dari {rp(g.target)} · {s.percent.toLocaleString('id-ID')}%
      </Text>
      <ProgressMeter
        label={'Kemajuan target tabungan ' + g.name}
        percent={s.percent}
        color={g.color}
      />
      <Text style={ui.text}>Sisa target {rp(s.remaining)}</Text>
      {g.due && (
        <Text style={ui.muted}>
          {g.due} · {s.days! < 0 ? Math.abs(s.days!) + ' hari lewat' : s.days + ' hari tersisa'}
        </Text>
      )}
      {s.monthly !== null && <Text style={ui.muted}>Kebutuhan per bulan {rp(s.monthly)}</Text>}
    </View>
  );
}
