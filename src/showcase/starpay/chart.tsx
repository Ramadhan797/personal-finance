import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatRupiah } from '../../utils/rupiah';
import { Copy, Empty, Heading } from './components';
import { type, type Palette } from './theme';

type Bin = { label: string; income: number; expense: number };
const plotHeight = 152;

export function SpendingTrend({ bins, palette }: { bins: readonly Bin[]; palette: Palette }) {
  const [selection, select] = useState<string>();
  const selected = bins.find(({ label }) => label === selection) ?? bins.at(-1);
  const max = Math.max(0, ...bins.flatMap(({ income, expense }) => [income, expense]));
  return (
    <View testID="r3-chart" style={s.chart}>
      <Heading palette={palette}>Tren arus kas</Heading>
      <Copy palette={palette} style={[type.small, { color: palette.muted }]}>Rupiah per rentang tanggal WIB</Copy>
      <View style={s.legend}>
        <Legend color={palette.incomePlot} label="Pemasukan" palette={palette} />
        <Legend color={palette.expensePlot} label="Pengeluaran" palette={palette} />
      </View>
      {!max ? <Empty palette={palette}>Belum ada arus kas pada filter ini.</Empty> : (
        <>
          <View role="group" aria-label="Grafik arus kas per rentang tanggal WIB" style={[s.plot, { borderColor: palette.divider }]}>
            {bins.map(({ label, income, expense }) => {
              const active = label === selected?.label;
              return (
                <Pressable accessibilityRole="button" aria-pressed={active} key={label}
                  accessibilityLabel={`Tanggal ${label}, pemasukan ${formatRupiah(income)}, pengeluaran ${formatRupiah(expense)}`}
                  onPress={() => select(label)}
                  style={[s.bin, active && { backgroundColor: palette.panel }]}>
                  <View aria-hidden style={s.bars}>
                    <View style={[s.bar, { height: income / max * plotHeight, backgroundColor: palette.incomePlot }]} />
                    <View style={[s.bar, { height: expense / max * plotHeight, backgroundColor: palette.expensePlot }]} />
                  </View>
                  <Copy palette={palette} style={[active ? type.strong : type.small, s.label]}>{label}</Copy>
                </Pressable>
              );
            })}
          </View>
          {selected && (
            <View role="status" aria-live="polite" style={[s.detail, { backgroundColor: palette.panel }]}>
              <Copy palette={palette} style={type.strong}>Tanggal {selected.label} · WIB</Copy>
              <Copy palette={palette}>Pemasukan {formatRupiah(selected.income)}</Copy>
              <Copy palette={palette}>Pengeluaran {formatRupiah(selected.expense)}</Copy>
            </View>
          )}
        </>
      )}
    </View>
  );
}

function Legend({ color, label, palette }: { color: string; label: string; palette: Palette }) {
  return (
    <View style={s.legendItem}>
      <View aria-hidden style={[s.dot, { backgroundColor: color }]} />
      <Copy palette={palette} style={type.small}>{label}</Copy>
    </View>
  );
}

export function Breakdown({ rows, total, palette }: {
  rows: readonly { id: string; name: string; amount: number }[]; total: number; palette: Palette;
}) {
  return (
    <View testID="r3-breakdown" style={s.chart}>
      <Heading palette={palette}>Rincian pengeluaran</Heading>
      {!total && <Empty palette={palette}>Belum ada pengeluaran.</Empty>}
      {rows.map(({ id, name, amount }) => {
        const percent = total > 0 ? 100 * amount / total : 0;
        return (
          <View key={id} style={s.category}>
            <Copy palette={palette} style={type.strong}>{name}</Copy>
            <Copy palette={palette} style={type.small}>
              {formatRupiah(amount)} · {percent.toLocaleString('id-ID', { maximumSignificantDigits: 3 })}%
            </Copy>
            <View aria-hidden style={[s.track, { backgroundColor: palette.divider }]}>
              <View style={[s.track, { width: `${percent}%`, backgroundColor: palette.expensePlot }]} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  chart: { gap: 12 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  plot: { flexDirection: 'row', justifyContent: 'space-evenly', gap: 4, borderBottomWidth: StyleSheet.hairlineWidth },
  bin: { borderRadius: 10, flex: 1, minWidth: 44, minHeight: 44, alignItems: 'stretch', justifyContent: 'flex-start', gap: 6 },
  bars: { height: plotHeight, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 4 },
  bar: { width: 20, maxWidth: '36%', borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  label: { textAlign: 'center', paddingBottom: 4 },
  detail: { borderRadius: 16, padding: 12, gap: 3 },
  category: { gap: 5 },
  track: { height: 5, borderRadius: 3, overflow: 'hidden' },
});
