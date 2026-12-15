import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatRupiah } from '../../utils/rupiah';
import { Icon, type IconName } from './icons';
import { wrap } from './runtime';
import { minimumTarget, radius, space, type, type SoftPalette } from './theme';

type Tone = 'income' | 'expense' | 'transfer' | 'schedule';
const actions = [
  { label: 'Pemasukan', tone: 'income', icon: 'arrow-down-left' },
  { label: 'Pengeluaran', tone: 'expense', icon: 'arrow-up-right' },
  { label: 'Transfer', tone: 'transfer', icon: 'arrow-left-right' },
  { label: 'Jadwal', tone: 'schedule', icon: 'calendar-days' },
] as const satisfies readonly { label: string; tone: Tone; icon: IconName }[];
export type Action = (typeof actions)[number]['label'];
export const toneFor = (palette: SoftPalette, tone: Tone) => ({
  income: { ink: palette.income, fill: palette.incomeBg },
  expense: { ink: palette.expense, fill: palette.expenseBg },
  transfer: { ink: palette.accentOnTint, fill: palette.lavender },
  schedule: { ink: palette.schedule, fill: palette.scheduleBg },
}[tone]);

export function Metric({ label, tone, icon, palette, amount, masked }: {
  label: string; tone: Tone; icon: IconName; palette: SoftPalette; amount: number; masked: boolean;
}) {
  const tint = toneFor(palette, tone);
  return (
    <View style={[s.metric, { backgroundColor: palette.metric }]}>
      <View style={[s.badge, { backgroundColor: tint.fill }]}><Icon name={icon} color={tint.ink} size={15} /></View>
      <View style={s.metricText}>
        <Text style={[type.caption, { color: palette.muted }]}>{label}</Text>
        <Text testID="soft-money" style={[type.amount, wrap, { color: palette.ink }]}>
          {masked ? 'Rp ••••••••' : formatRupiah(amount)}
        </Text>
      </View>
    </View>
  );
}

export function QuickActions({ palette, columns, onSelect, transferLabel = 'Transfer' }: {
  palette: SoftPalette; columns: 2 | 4; onSelect: (label: Action) => void; transferLabel?: string;
}) {
  return (
    <View testID="soft-actions" style={s.actions}>
      {Array.from({ length: actions.length / columns }, (_, row) => (
        <View key={row} style={s.actionRow}>
          {actions.slice(row * columns, (row + 1) * columns).map(({ label, tone, icon }) => {
            const tint = toneFor(palette, tone);
            return (
              <Pressable key={label} accessibilityRole="button" accessibilityLabel={tone === 'transfer' ? transferLabel : label}
                onPress={() => onSelect(label)}
                style={({ pressed }) => [s.actionCard, { backgroundColor: tint.fill }, pressed && s.pressed]}>
                <Icon name={icon} size={27} color={tint.ink} />
                <Text style={[type.action, s.center, wrap, { color: palette.ink }]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  metric: { flex: 1, minWidth: 0, minHeight: 45, borderRadius: radius.pill, paddingVertical: 5,
    paddingHorizontal: 6, flexDirection: 'row', alignItems: 'center', gap: 5 },
  metricText: { flex: 1, minWidth: 0 },
  badge: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  actions: { gap: 9 },
  actionRow: { flexDirection: 'row', gap: 9 },
  actionCard: { flex: 1, minWidth: minimumTarget, minHeight: 73, borderRadius: radius.panel, alignItems: 'center',
    justifyContent: 'space-between', paddingVertical: 10, paddingHorizontal: 2, gap: space.small },
  center: { textAlign: 'center' },
  pressed: { opacity: 0.72 },
});
