import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { formatRupiah } from '../../utils/rupiah';
import { wrap } from './runtime';
import { radius, space, type, type SoftPalette } from './theme';

export const series = [
  { key: 'net', name: 'Bersih', label: 'Arus kas bersih' },
  { key: 'income', name: 'Masuk', label: 'Pemasukan' },
  { key: 'expense', name: 'Keluar', label: 'Pengeluaran' },
] as const;
export type SeriesKey = (typeof series)[number]['key'];

export type CashMonth = { month: string; period?: string; income: number; expense: number };

export function CashChart({ months, palette, reference = false, metric = 'net', stacked = false, full = false, exact = false }: {
  months: readonly CashMonth[]; palette: SoftPalette; reference?: boolean; metric?: SeriesKey; stacked?: boolean; full?: boolean; exact?: boolean;
}) {
  const label = series.find(({ key }) => key === metric)?.label ?? 'Arus kas bersih';
  const values = months.map(({ month, period, income, expense }) => ({
    month, period, amount: metric === 'net' ? income - expense : metric === 'income' ? income : expense,
  }));
  const min = Math.min(0, ...values.map(({ amount }) => amount));
  const max = Math.max(0, ...values.map(({ amount }) => amount));
  const span = max - min || 1;
  const plotHeight = 59;
  const baseline = plotHeight * max / span;
  const latest = values.at(-1)?.amount ?? 0;
  const total = full || exact ? formatRupiah(latest)
    : Math.abs(latest) < 1_000_000 ? formatRupiah(latest)
      : `${latest < 0 ? '−' : ''}Rp${(Math.abs(latest) / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} jt`;
  const description = `${label}, ${values[0]?.period ?? 'Juli'} hingga ${values.at(-1)?.period ?? 'Desember'}: ${values.map(({ month, period, amount }) =>
    `${period ?? month} ${formatRupiah(amount)}`).join(', ')}.`;
  return (
    <View testID="soft-chart" style={[s.panel, stacked && s.stack, { backgroundColor: palette.panel }]}>
      <View style={s.graph} accessible role="img" accessibilityLabel={description}>
        <Svg width="100%" height={plotHeight} viewBox={`0 0 222 ${plotHeight}`}
          preserveAspectRatio="none" aria-hidden accessible={false}>
          {min < 0 && <Line x1={0} x2={222} y1={baseline} y2={baseline} stroke={palette.muted} />}
          {values.map(({ month, amount }, index) => {
            const size = Math.abs(amount) * plotHeight / span;
            return <Rect key={month} x={9 + index * 37} y={baseline - Math.max(0, amount) * plotHeight / span}
              height={size} width={19} rx={6} fill={index === values.length - 1
                ? palette.accent : reference ? palette.barReference : palette.bar} testID="soft-chart-bar" />;
          })}
        </Svg>
        <View style={s.axis} aria-hidden accessibilityElementsHidden>
          {values.map(({ month }, index) => <Text key={month} style={[type.caption, s.tick,
            index === values.length - 1 && type.action, { color: palette.muted }]}>{month}</Text>)}
        </View>
      </View>
      <View style={[s.total, (full || stacked) && s.wideTotal, { backgroundColor: latest < 0 ? palette.expenseBg : palette.incomeBg }]}>
        <Text style={[type.action, wrap, { color: latest < 0 ? palette.expense : palette.income }]}>{total}</Text>
        <Text style={[type.caption, wrap, { color: latest < 0 ? palette.expense : palette.income }]}>{label}</Text>
      </View>
    </View>
  );
}

const referenceDonut = ['#8664D4', '#D975BB', '#A8C47C', '#A8A3C1'];
const ringRadius = 83;
const circumference = 2 * Math.PI * ringRadius;

export function SpendingDonut({ slices, palette, reference }: {
  slices: readonly { label: string; value: number }[]; palette: SoftPalette; reference: boolean;
}) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const colors = reference ? referenceDonut : palette.donut;
  let offset = 0;
  const segments = [];
  for (const [index, { label, value }] of slices.entries()) {
    const share = total > 0 ? value / total : 0;
    segments.push({ label, value, share, start: offset, color: colors[index % colors.length] });
    offset += share * circumference;
  }
  return (
    <View style={[s.donutPanel, { backgroundColor: palette.panel }]}>
      <Text accessibilityRole="header" style={[type.section, { color: palette.ink }]}>Pengeluaran per kategori</Text>
      <Svg width={150} height={150} viewBox="0 0 188 188" aria-hidden accessible={false} style={s.ring}>
        <Circle cx={94} cy={94} r={ringRadius} fill="none" stroke={palette.divider} strokeWidth={11} />
        {segments.map(({ label, share, start, color }) => {
          const length = share * circumference;
          const gap = reference ? 6 : 16;
          return length > gap && <Circle key={label} cx={94} cy={94} r={ringRadius} fill="none" stroke={color}
            strokeWidth={11} strokeLinecap="round" strokeDasharray={[length - gap, circumference]}
            strokeDashoffset={-start} rotation={-90} originX={94} originY={94} testID="soft-donut-slice" />;
        })}
      </Svg>
      {segments.map(({ label, value, share, color }) => (
        <View key={label} style={s.legendRow}>
          <View aria-hidden style={[s.dot, { backgroundColor: color }]} />
          <Text style={[type.body, s.legendName, { color: palette.ink }]}>{label}</Text>
          <Text style={[type.amount, wrap, { color: palette.ink }]}>
            {Math.round(share * 100)}% · {formatRupiah(value)}
          </Text>
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  donutPanel: { borderRadius: radius.panel, padding: space.control, gap: space.small },
  ring: { alignSelf: 'center' },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: space.small },
  legendName: { flex: 1, minWidth: 0 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  panel: { borderRadius: radius.panel, paddingHorizontal: space.control, paddingTop: 12, paddingBottom: 4,
    flexDirection: 'row', alignItems: 'flex-start', gap: space.pair },
  stack: { flexDirection: 'column', gap: space.small },
  graph: { flex: 1, width: '100%', minWidth: 0 },
  axis: { flexDirection: 'row' },
  tick: { flex: 1, textAlign: 'center' },
  total: { width: 88, borderRadius: radius.segment, paddingHorizontal: 9, paddingVertical: space.small,
    gap: 2, alignItems: 'flex-start' },
  wideTotal: { width: '100%' },
});
