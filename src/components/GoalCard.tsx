import { Text, View } from 'react-native';
import type { Goal } from '../types/planning';
import { useHome } from '../hooks/useHome';
import { goalStats } from '../domain/savings';
import { formatRupiah as rp } from '../utils/rupiah';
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
      <Text style={ui.text}>
        dari {rp(g.target)} · {s.percent.toLocaleString('id-ID')}%
      </Text>
      <View style={{ backgroundColor: '#48445F', borderRadius: 4, height: 6 }}>
        <View
          style={{
            width: `${Math.min(100, s.percent)}%`,
            height: 6,
            backgroundColor: g.color,
            borderRadius: 4,
          }}
        />
      </View>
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
