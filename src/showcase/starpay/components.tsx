import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';
import { Icon, type IconName } from './icons';
import { wrap } from '../../design/soft-playful/runtime';
import { formatRupiah } from '../../utils/rupiah';
import { formatDate } from '../../localization/id';
import type { Entry } from '../../types/finance';
import { categories } from './fixtures';
import { calendarArtwork, cardSurface, type Surface } from './private-surfaces';
import { geometry as g, source, type, type Palette } from './theme';

export function Copy({ children, palette, style }: {
  children: ReactNode; palette: Palette; style?: StyleProp<TextStyle>;
}) {
  return <Text style={[type.body, wrap, { color: palette.ink }, style]}>{children}</Text>;
}

export function Heading({ children, palette, size = type.h4 }: {
  children: ReactNode; palette: Palette; size?: TextStyle;
}) {
  return <Text accessibilityRole="header" style={[size, wrap, { color: palette.ink }]}>{children}</Text>;
}

export function WalletCarousel({ children }: { children: ReactNode }) {
  return (
    <ScrollView horizontal testID="r3-wallets" accessibilityLabel="Daftar dompet"
      showsHorizontalScrollIndicator snapToInterval={g.walletWidth + g.walletGap}
      style={{ marginHorizontal: -g.margin }}
      contentContainerStyle={{ gap: g.walletGap, paddingHorizontal: g.margin }}>
      {children}
    </ScrollView>
  );
}

export function WalletCard({ variant, name, balance, available }: {
  variant: Surface; name: string; balance: number; available: number;
}) {
  return (
    <View testID="r3-wallet" style={[s.wallet, {
      backgroundColor: variant === 'lavender' ? source.lavender : source.peach,
    }]}>
      <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
        {cardSurface(variant)}
      </View>
      <View style={s.walletContent}>
        <View style={s.walletTitle}>
          <Icon name="wallet" color={source.midnight} size={20} />
          <Text style={[type.h5, wrap, { color: source.midnight }]}>{name}</Text>
        </View>
        <View style={s.walletValues}>
          <Text style={[type.small, { color: source.midnight }]}>Saldo dompet</Text>
          <Text testID="r3-money" style={[type.walletMoney, wrap, { color: source.midnight }]}>{formatRupiah(balance)}</Text>
          <Text style={[type.small, wrap, { color: source.midnight }]}>Dana bebas · {formatRupiah(available)}</Text>
        </View>
      </View>
    </View>
  );
}

export function BalanceSummary({ total, available, palette }: { total: number; available: number; palette: Palette }) {
  return (
    <View testID="r3-balance">
      <Copy palette={palette} style={{ color: palette.muted }}>Total saldo dompet</Copy>
      <Copy palette={palette} style={type.balance}>{formatRupiah(total)}</Copy>
      <Copy palette={palette} style={{ color: palette.muted }}>Dana bebas alokasi · {formatRupiah(available)}</Copy>
    </View>
  );
}

export function QuickAction({ icon, label, palette, onPress, wide }: {
  wide: boolean; icon: 'arrow-down-left' | 'arrow-up-right' | 'arrow-left-right' | 'calendar-days'; label: string; palette: Palette; onPress: () => void;
}) {
  const [surface, ink] = {
    'arrow-down-left': [palette.incomeSurface, palette.income],
    'arrow-up-right': [palette.expenseSurface, palette.expense],
    'arrow-left-right': [palette.transferSurface, palette.transfer],
    'calendar-days': [palette.calendarSurface, palette.calendar],
  }[icon];
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => [s.quickAction, wide && { flexBasis: '42%' }, pressed && s.pressed]}>
      <View style={[s.actionIcon, { backgroundColor: surface }]}>
        {(icon === 'calendar-days' && calendarArtwork()) || <Icon name={icon} color={ink} size={29} />}
      </View>
      <Text style={[type.small, s.center, s.actionLabel, { color: palette.ink }]}>{label}</Text>
    </Pressable>
  );
}

export function TransactionRow({ entry, palette }: { entry: Entry; palette: Palette }) {
  const positive = entry.kind === 'income';
  const transfer = entry.kind === 'transfer';
  const color = transfer ? palette.transfer : positive ? palette.income : palette.expense;
  const sign = transfer ? '' : positive ? '+' : '−';
  const icon = categories.find(({ id }) => id === entry.categoryId)?.icon ?? 'arrow-left-right';
  return (
    <View testID="r3-row" style={[s.row, { borderColor: palette.divider }]}>
      <View style={[s.rowIcon, { backgroundColor: palette.panel }]}>
        <Icon name={icon} color={color} size={19} />
      </View>
      <View style={s.rowText}>
        <Copy palette={palette} style={type.strong}>{entry.title}</Copy>
        <Copy palette={palette} style={[type.small, { color: palette.muted }]}>{formatDate(entry.occurredAt)}</Copy>
      </View>
      <Copy palette={palette} style={[type.strong, s.rowAmount, { color }]}>
        {sign}{formatRupiah(entry.amount)}
      </Copy>
    </View>
  );
}

export function MetricPair({ income, expense, palette, stack }: {
  income: number; expense: number; palette: Palette; stack: boolean;
}) {
  return (
    <View style={[s.metrics, stack && { flexDirection: 'column' }]}>
      <SummaryCard label="Pemasukan" value={income} color={palette.income} icon="arrow-down-left" palette={palette} />
      <SummaryCard label="Pengeluaran" value={expense} color={palette.expense} icon="arrow-up-right" palette={palette} />
    </View>
  );
}

function SummaryCard({ label, value, color, icon, palette }: {
  label: string; value: number; color: string; icon: IconName; palette: Palette;
}) {
  return (
    <View testID="r3-metric" style={[s.metric, { backgroundColor: palette.panel }]}>
      <View style={s.metricLabel}>
        <Icon name={icon} color={color} size={19} />
        <Copy palette={palette} style={[type.small, { color: palette.muted }]}>{label}</Copy>
      </View>
      <Copy palette={palette} style={[type.h5, { color }]}>{formatRupiah(value)}</Copy>
    </View>
  );
}

export function Segments<T extends string>({ options, selected, onSelect, palette, label }: {
  options: readonly { value: T; label: string }[]; selected: T; onSelect: (value: T) => void;
  palette: Palette; label: string;
}) {
  return (
    <View role="group" aria-label={label} style={[s.segments, { backgroundColor: palette.panel }]}>
      {options.map((option) => {
        const active = selected === option.value;
        return (
          <Pressable accessibilityRole="button" key={option.value} aria-pressed={active}
            onPress={() => onSelect(option.value)}
            style={[s.segment, active && { backgroundColor: palette.primary }]}>
            <Copy palette={palette} style={[type.strong, s.center, { color: active ? palette.onPrimary : palette.ink }]}>
              {option.label}
            </Copy>
          </Pressable>
        );
      })}
    </View>
  );
}

export function PrimaryButton({ title, onPress, palette }: { title: string; onPress: () => void; palette: Palette }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [s.button, { backgroundColor: palette.primary }, pressed && s.pressed]}>
      <Copy palette={palette} style={[type.strong, s.center, { color: palette.onPrimary }]}>{title}</Copy>
    </Pressable>
  );
}

export function Empty({ children, palette }: { children: ReactNode; palette: Palette }) {
  return <Copy palette={palette} style={[s.empty, { color: palette.muted }]}>{children}</Copy>;
}

const s = StyleSheet.create({
  wallet: { width: g.walletWidth, minHeight: g.walletHeight, borderRadius: g.walletRadius, overflow: 'hidden',
    padding: 20 },
  walletContent: { gap: 10, zIndex: 1 },
  walletTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  walletValues: { gap: 4, marginTop: 12 },
  quickAction: { minWidth: 44, flex: 1, gap: 8, alignItems: 'center', justifyContent: 'flex-start' },
  actionLabel: { fontSize: 11 },
  actionIcon: { width: 56, maxWidth: '100%', height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  pressed: { opacity: 0.72 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', minHeight: g.rowHeight, paddingVertical: 12,
    columnGap: 12, rowGap: 4, borderBottomWidth: StyleSheet.hairlineWidth },
  rowText: { flexGrow: 1, flexBasis: 74, minWidth: 0, gap: 3 },
  rowIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  rowAmount: { textAlign: 'right', marginLeft: 'auto', maxWidth: '100%' },
  metricLabel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metrics: { flexDirection: 'row', gap: g.metricGap },
  metric: { flex: 1, minWidth: 0, minHeight: g.metricHeight, borderRadius: g.metricRadius,
    justifyContent: 'center', padding: 14, gap: 4 },
  segments: { flexDirection: 'row', padding: 4, gap: 4, borderRadius: 30 },
  segment: { flex: 1, minHeight: 44, justifyContent: 'center', borderRadius: 26, paddingHorizontal: 6, paddingVertical: 4 },
  button: { width: g.buttonWidth, maxWidth: '100%', minHeight: g.buttonHeight, borderRadius: g.buttonRadius,
    alignSelf: 'center', justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 8 },
  empty: { paddingVertical: 16 },
});
