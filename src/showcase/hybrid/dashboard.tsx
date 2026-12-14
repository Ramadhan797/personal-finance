import { GlassView } from 'expo-glass-effect';
import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import {
  Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type LayoutChangeEvent, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeIcon } from '../../components/HomeIcon';
import { formatRupiah as rp } from '../../utils/rupiah';
import { useShowcaseTheme } from '../appearance';
import { useGlassAppearance } from '../glass-appearance';
import { BalanceArtwork, BrandMark, UtilityIcon } from './artwork';
import {
  chartMax, monthExpenses, monthIncome, monthLabel, spending, totalBalance, transactions, wallets,
  weekLabel,
} from './fixtures';
import { hero, layout as l, palettes, textStyles as t, type Palette } from './theme';
import './safe-area';

const shortcuts = [
  { id: 'home', label: 'Ringkasan', icon: 'home' },
  { id: 'trend', label: 'Tren', icon: 'insight' },
  { id: 'wallets', label: 'Dompet', icon: 'wallet' },
  { id: 'activity', label: 'Aktivitas', icon: 'bill' },
] as const;
type Section = (typeof shortcuts)[number]['id'];

const web = Platform.OS === 'web';
const webInsets = (zone: 'top' | 'content' | 'dock') => web ? { dataSet: { hybridInsets: zone } } : {};
// React Native Web forwards custom properties for the CSS safe-area rules.
const webGap = {
  '--hybrid-gutter': l.gutter + 'px',
  '--hybrid-dock-gap': l.sm + 'px',
} as ViewStyle;

function signed(amount: number) {
  return amount > 0 ? '+' + rp(amount) : rp(amount);
}

export function HybridDashboard() {
  const { scheme, select } = useShowcaseTheme();
  const palette = palettes[scheme];
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const available = Math.min(width, l.maxWidth) - Math.max(l.gutter, insets.left) - Math.max(l.gutter, insets.right);
  const stacked = available / fontScale < 316;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const offsets = useRef<Partial<Record<Section, number>>>({});
  const dark = scheme === 'dark';

  function locate(section: Section, { nativeEvent }: LayoutChangeEvent) {
    offsets.current[section] = nativeEvent.layout.y;
  }

  function jump(section: Section) {
    const y = offsets.current[section];
    if (y === undefined) return;
    scroll.current?.scrollTo({ y: section === 'home' ? 0 : Math.max(0, y - l.md), animated: false });
  }

  return (
    <View {...webInsets('top')} style={[s.root, { backgroundColor: palette.canvas },
      web ? webGap : { paddingTop: insets.top }]} testID="hybrid-dashboard">
      <ScrollView
        ref={scroll}
        style={s.scroll}
        testID="hybrid-scroll"
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustContentInsets={false}
        automaticallyAdjustsScrollIndicatorInsets={false}
      >
        <View {...webInsets('content')} style={[s.column, !web && {
          paddingLeft: Math.max(l.gutter, insets.left),
          paddingRight: Math.max(l.gutter, insets.right),
        }]}>
          <View onLayout={(event) => locate('home', event)} style={s.intro}>
            <View style={s.toolbar} testID="hybrid-toolbar">
              <View style={s.brand}>
                <View style={s.brandMark}><BrandMark /></View>
                <Text style={[t.brand, { color: palette.ink }]}>Financuy</Text>
              </View>
              <View style={s.toolbarActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={dark ? 'Gunakan tema terang' : 'Gunakan tema gelap'}
                  onPress={() => select(dark ? 'light' : 'dark')}
                  style={({ pressed }) => [s.iconButton, { backgroundColor: palette.surface }, pressed && s.pressed]}
                >
                  <UtilityIcon name={dark ? 'sun' : 'moon'} color={palette.ink} size={19} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Kembali ke showcase komponen"
                  onPress={() => router.dismissTo('/')}
                  style={({ pressed }) => [s.iconButton, { backgroundColor: palette.surface }, pressed && s.pressed]}
                >
                  <UtilityIcon name="grid" color={palette.ink} size={19} />
                </Pressable>
              </View>
            </View>
            <View style={s.sectionTitle}>
              <Text accessibilityRole="header" style={[s.flexText, t.title, { color: palette.ink }]}>Ringkasan</Text>
              <Text style={[t.label, { color: palette.muted }]}>{monthLabel}</Text>
            </View>
            <Balance palette={palette} />
            <View style={[s.metrics, stacked && s.stacked]}>
              <Metric label="Pemasukan" amount={monthIncome} income palette={palette} />
              <Metric label="Pengeluaran" amount={monthExpenses} income={false} palette={palette} />
            </View>
          </View>
          <View onLayout={(event) => locate('trend', event)} style={s.section}>
            <SectionHeading title="Tren pengeluaran" detail={weekLabel} palette={palette} />
            <SpendingChart palette={palette} />
          </View>
          <View onLayout={(event) => locate('wallets', event)} style={s.section}>
            <SectionHeading title="Dompet" detail={wallets.length + ' dompet'} palette={palette} />
            <View style={[s.wallets, stacked && s.stacked]}>
              {wallets.map((wallet) => (
                <View key={wallet.name} style={[s.wallet, { backgroundColor: palette.surface }]}>
                  <View style={[s.badge, { backgroundColor: wallet.icon === 'bank' ? palette.incomeWash : palette.walletWash }]}>
                    {wallet.icon === 'bank'
                      ? <UtilityIcon name="bank" color={palette.income} />
                      : <HomeIcon name="wallet" color={palette.ink} />}
                  </View>
                  <View style={s.flexText}>
                    <Text style={[t.caption, { color: palette.muted }]}>{wallet.name}</Text>
                    <Text selectable testID="hybrid-money" style={[t.amount, { color: palette.ink }]}>{rp(wallet.amount)}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
          <View onLayout={(event) => locate('activity', event)} style={s.section}>
            <SectionHeading title="Aktivitas terbaru" palette={palette} />
            <View>
              {transactions.map(({ id, name, detail, icon, amount }) => (
                <View key={id} style={[s.transaction, { borderColor: palette.line }]}>
                  <View style={[s.transactionInfo, stacked && s.fullWidth]}>
                    <View style={[s.badge, { backgroundColor: amount > 0 ? palette.incomeWash : palette.surface }]}>
                      <HomeIcon name={icon} color={amount > 0 ? palette.income : palette.ink} />
                    </View>
                    <View style={s.flexText}>
                      <Text style={[t.body, { color: palette.ink }]}>{name}</Text>
                      <Text style={[t.caption, { color: palette.muted }]}>{detail}</Text>
                    </View>
                  </View>
                  <Text selectable testID="hybrid-money" style={[t.amount, s.transactionValue,
                    { color: amount > 0 ? palette.income : palette.ink }, stacked && s.fullWidth]}>
                    {signed(amount)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
      <Dock palette={palette} insets={insets} jump={jump} />
    </View>
  );
}

function Balance({ palette }: { palette: Palette }) {
  const [hidden, setHidden] = useState(false);
  return (
    <View style={[s.hero, { backgroundColor: palette.heroStart }]}>
      <BalanceArtwork palette={palette} />
      <View style={s.balanceHeader}>
        <Text style={[t.label, s.balanceLabel]}>TOTAL SALDO</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={hidden ? 'Tampilkan saldo total' : 'Sembunyikan saldo total'}
          onPress={() => setHidden(!hidden)}
          style={({ pressed }) => [s.iconButton, s.balanceEye, pressed && s.pressed]}
        >
          <HomeIcon name={hidden ? 'eyeOff' : 'eye'} color={hero.text} size={19} />
        </Pressable>
      </View>
      {hidden
        ? <Text accessibilityLabel="Saldo total disembunyikan" style={[t.balance, s.balanceValue]}>••••••••</Text>
        : <Text selectable testID="hybrid-money" style={[t.balance, s.balanceValue]}>
            <Text style={t.currency}>Rp</Text>{rp(totalBalance).slice(2)}
          </Text>}
      <View style={s.netFlow}>
        <Text selectable testID="hybrid-money" style={[t.label, s.netValue]}>{signed(monthIncome - monthExpenses)}</Text>
        <Text style={[t.caption, { color: hero.muted }]}>Arus kas bersih bulan ini</Text>
      </View>
    </View>
  );
}

function Metric({ label, amount, income, palette }: {
  label: string; amount: number; income: boolean; palette: Palette;
}) {
  const tint = income ? palette.income : palette.expense;
  return (
    <View style={s.metric}>
      <View style={[s.metricIcon, { backgroundColor: income ? palette.incomeWash : palette.expenseWash }]}>
        <HomeIcon name={income ? 'income' : 'expense'} color={tint} size={16} />
      </View>
      <View style={s.flexText}>
        <Text style={[t.caption, { color: palette.muted }]}>{label}</Text>
        <Text selectable testID="hybrid-money" style={[t.metric, { color: palette.ink }]}>{rp(amount)}</Text>
      </View>
    </View>
  );
}

function SectionHeading({ title, detail, palette }: {
  title: string; detail?: string; palette: Palette;
}) {
  return (
    <View style={s.sectionTitle}>
      <Text accessibilityRole="header" style={[s.flexText, t.section, { color: palette.ink }]}>{title}</Text>
      {detail && <Text style={[t.label, { color: palette.muted }]}>{detail}</Text>}
    </View>
  );
}

function SpendingChart({ palette }: { palette: Palette }) {
  const [day, setDay] = useState(4);
  return (
    <View style={[s.chart, { backgroundColor: palette.surface }]}>
      <View style={s.chartSummary} accessibilityLiveRegion="polite" aria-live="polite">
        <Text selectable testID="hybrid-money" style={[t.chartValue, { color: palette.ink }]}>{rp(spending[day].amount)}</Text>
        <Text style={[t.caption, { color: palette.muted }]}>{spending[day].label}</Text>
      </View>
      <View style={s.plot}>
        <View accessible={false} aria-hidden style={s.axis}>
          {['500 rb', '250 rb', '0'].map((label) => (
            <Text key={label} style={[t.caption, { color: palette.muted }]}>{label}</Text>
          ))}
        </View>
        <View style={s.plotArea}>
          <View pointerEvents="none" aria-hidden style={s.grid}>
            {[0, 1, 2].map((line) => <View key={line} style={[s.gridLine, { backgroundColor: palette.line }]} />)}
          </View>
          {spending.map((point, index) => {
            const active = index === day;
            return (
              <Pressable key={point.short} accessibilityRole="button"
                accessibilityLabel={point.label + ', ' + rp(point.amount)}
                accessibilityState={{ selected: active }} aria-pressed={active}
                onPress={() => setDay(index)} style={s.day}>
                <View style={s.barTrack}>
                  <View style={[s.bar, {
                    height: (point.amount / chartMax * 100) + '%',
                    backgroundColor: active ? palette.barActive : palette.bar,
                  }]} />
                </View>
                <Text style={[active ? t.label : t.caption, { color: active ? palette.brand : palette.muted }]}>
                  {point.short}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

function Dock({ palette, insets, jump }: {
  palette: Palette; insets: ReturnType<typeof useSafeAreaInsets>; jump: (section: Section) => void;
}) {
  const { allowed, scheme } = useGlassAppearance();
  return (
    <View {...webInsets('dock')} style={[s.footer, !web && {
      paddingLeft: Math.max(l.gutter, insets.left),
      paddingRight: Math.max(l.gutter, insets.right),
      paddingBottom: Math.max(l.sm, insets.bottom),
    }]}>
      <View role="navigation" aria-label="Pintasan dashboard" testID="hybrid-dock"
        style={[s.dock, !allowed && {
          backgroundColor: palette.dockFill, boxShadow: palette.dockShadow,
          borderColor: palette.line, borderWidth: StyleSheet.hairlineWidth,
        }]}>
        {allowed && <GlassView pointerEvents="none" accessible={false} colorScheme={scheme}
          tintColor={palette.dockTint} style={[StyleSheet.absoluteFill, s.dockGlass]} />}
        {shortcuts.map(({ id, label, icon }) => (
          <Pressable key={id} accessibilityRole="button" accessibilityLabel={'Ke ' + label}
            onPress={() => jump(id)} style={({ pressed }) => [s.shortcut, pressed && s.pressed]}>
            <View style={[s.shortcutIcon, id === 'home' && { backgroundColor: palette.activeDock }]}>
              <HomeIcon name={icon} size={20} color={id === 'home' ? palette.brand : palette.ink} />
            </View>
            <Text style={[t.dock, s.shortcutLabel, { color: id === 'home' ? palette.brand : palette.muted }]}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const barHeight = 67;
const s = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flex: 1 },
  column: { width: '100%', maxWidth: l.maxWidth, alignSelf: 'center', gap: l.section, paddingTop: l.md, paddingBottom: l.lg },
  intro: { gap: 10 },
  toolbar: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between', gap: l.sm },
  brand: { flexDirection: 'row', alignItems: 'center', gap: l.sm },
  brandMark: { height: 36, width: 36, borderRadius: 13, backgroundColor: hero.accent, alignItems: 'center', justifyContent: 'center' },
  toolbarActions: { flexDirection: 'row', gap: l.xs },
  iconButton: { minWidth: l.target, minHeight: l.target, alignItems: 'center', justifyContent: 'center', borderRadius: l.circle },
  pressed: { opacity: 0.65 },
  section: { gap: l.sm },
  sectionTitle: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: l.sm },
  flexText: { flexGrow: 1, flexShrink: 1, minWidth: 0 },
  hero: { borderRadius: l.heroRadius, borderCurve: 'continuous', overflow: 'hidden', paddingHorizontal: l.gutter, paddingTop: l.sm, paddingBottom: l.lg },
  balanceHeader: { flexDirection: 'row', gap: l.sm, justifyContent: 'space-between', alignItems: 'center' },
  balanceLabel: { flexShrink: 1, color: hero.muted, letterSpacing: 1.5 },
  balanceEye: { backgroundColor: hero.tint },
  balanceValue: { color: hero.text },
  netFlow: { flexDirection: 'row', flexWrap: 'wrap', gap: l.sm, alignItems: 'center', marginTop: l.md },
  netValue: { color: hero.accent, backgroundColor: hero.tint, borderRadius: l.md, overflow: 'hidden',
    paddingHorizontal: l.sm, paddingVertical: l.xs, fontVariant: ['tabular-nums'] },
  metrics: { flexDirection: 'row', gap: l.sm },
  stacked: { flexDirection: 'column' },
  metric: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: l.sm, minWidth: 0, paddingVertical: l.xs },
  metricIcon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  chart: { borderRadius: l.surfaceRadius, borderCurve: 'continuous', paddingHorizontal: l.md,
    paddingVertical: 10, gap: l.md },
  chartSummary: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: l.sm },
  plot: { flexDirection: 'row', gap: l.xs },
  axis: { height: barHeight + 8, justifyContent: 'space-between', alignItems: 'flex-end', paddingRight: l.xs },
  plotArea: { flex: 1, flexDirection: 'row' },
  grid: { position: 'absolute', left: 0, right: 0, top: 0, height: barHeight, justifyContent: 'space-between' },
  gridLine: { height: StyleSheet.hairlineWidth },
  day: { flex: 1, minWidth: 0, alignItems: 'center', gap: l.xs },
  barTrack: { height: barHeight, width: '100%', alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: '56%', maxWidth: 26, borderRadius: 5 },
  wallets: { flexDirection: 'row', gap: l.sm },
  wallet: { flex: 1, minWidth: 0, paddingHorizontal: l.md, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: l.sm,
    borderRadius: l.surfaceRadius, borderCurve: 'continuous' },
  badge: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  transaction: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between',
    gap: l.sm, minHeight: 53, paddingVertical: l.sm, borderTopWidth: StyleSheet.hairlineWidth },
  transactionInfo: { flexDirection: 'row', alignItems: 'center', gap: l.md, flexGrow: 1, flexBasis: '52%' },
  transactionValue: { textAlign: 'right', flexShrink: 1 },
  fullWidth: { flexBasis: '100%' },
  footer: { alignItems: 'center', paddingTop: l.xs },
  dock: { width: '100%', maxWidth: l.maxWidth - 2 * l.gutter, borderRadius: 30,
    flexDirection: 'row', padding: l.xs },
  dockGlass: { borderRadius: 30, borderCurve: 'continuous' },
  shortcut: { flex: 1, minHeight: l.target, alignItems: 'center', justifyContent: 'center',
    paddingTop: 2, paddingBottom: 3, gap: 2, minWidth: 0 },
  shortcutIcon: { minWidth: 48, minHeight: 26, paddingHorizontal: l.xs, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center' },
  shortcutLabel: { textAlign: 'center' },
});
