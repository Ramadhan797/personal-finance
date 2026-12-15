import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatRupiah } from '../../utils/rupiah';
import { useShowcaseTheme } from '../appearance';
import { Shape } from '../violet/components';
import { maxWidth, safe, useVioletFonts, web, wrap } from '../violet/runtime';
import { minimumTarget } from '../violet/theme';
import { CashChart, SpendingDonut, series, type SeriesKey } from './chart';
import { ProgressBar, SectionHeading, Segments, SoftDock, type DockItem } from './components';
import { activities, currentMonth, spending } from './fixtures';
import { Icon, type IconName } from './icons';
import { notices } from './notices';
import { heroContour, radius, softPalettes, space, type, type SoftPalette } from './theme';
import '../violet/insets';

const fox = require('../../../docs/design/soft-playful/assets/fluent/fox_3d.png');
type Tone = 'income' | 'expense' | 'transfer' | 'schedule';
const actions = [
  { label: 'Pemasukan', tone: 'income', icon: 'arrow-down-left' },
  { label: 'Pengeluaran', tone: 'expense', icon: 'arrow-up-right' },
  { label: 'Transfer', tone: 'transfer', icon: 'arrow-left-right' },
  { label: 'Jadwal', tone: 'schedule', icon: 'calendar-days' },
] as const satisfies readonly { label: string; tone: Tone; icon: IconName }[];
type Action = (typeof actions)[number]['label'];
type Panel = Action | Exclude<DockItem, 'Beranda'> | 'Aksi cepat' | 'Aktivitas terbaru' | 'Arus kas bulanan' |
  'Tambah transaksi' | 'Lisensi aset';

const toneFor = (palette: SoftPalette, tone: Tone) => ({
  income: { ink: palette.income, fill: palette.incomeBg },
  expense: { ink: palette.expense, fill: palette.expenseBg },
  transfer: { ink: palette.accentOnTint, fill: palette.lavender },
  schedule: { ink: palette.schedule, fill: palette.scheduleBg },
}[tone]);

const actionDescriptions: Record<Action | 'Tambah transaksi', string> = {
  Pemasukan: 'Pratinjau untuk mencatat uang masuk ke dompet.',
  Pengeluaran: 'Pratinjau untuk mencatat uang keluar dari dompet.',
  Transfer: 'Pratinjau untuk memindahkan uang antar-dompet.',
  Jadwal: 'Pratinjau untuk melihat transaksi terjadwal.',
  'Tambah transaksi': 'Pilih pemasukan, pengeluaran, atau transfer dari aksi cepat.',
};

export function SoftPlayfulHome() {
  const { scheme, select } = useShowcaseTheme();
  const { kontras, nominal, teks } = useLocalSearchParams<{ kontras?: string; nominal?: string; teks?: string }>();
  const [loaded, error] = useVioletFonts();
  const [visible, setVisible] = useState(true);
  const [panel, setPanel] = useState<Panel>();
  const [width, setWidth] = useState(0);
  const { fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const palette = softPalettes[scheme];
  const reference = kontras === 'referensi';
  const scale = Math.max(fontScale, teks === 'besar' ? 1.5 : 1);
  const long = nominal === 'panjang';
  const large = scale > 1.25;
  const narrow = width > 0 && width < 360;
  const balance = formatRupiah(long ? Number.MAX_SAFE_INTEGER : 27_349_500);
  const flowMultiplier = long ? 10_000_000 : 1;

  return (
    <View {...safe('home')} style={[s.root, { backgroundColor: palette.canvas }, !web && {
      paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right,
    }]}>
      <View style={s.frame} testID="soft-home" onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {!loaded ? (
          <Text accessibilityLiveRegion="polite" style={[type.body, s.status, { color: palette.ink }]}>
            {error ? 'Lato gagal dimuat.' : 'Memuat Lato…'}
          </Text>
        ) : (
          <>
            <ScrollView testID="soft-scroll" style={s.root} contentContainerStyle={s.content}
              contentInsetAdjustmentBehavior="never" automaticallyAdjustContentInsets={false}
              automaticallyAdjustsScrollIndicatorInsets={false} showsVerticalScrollIndicator={false}>
              <View style={s.header}>
                <Image source={fox} style={s.avatar} resizeMode="contain" accessible={false} aria-hidden />
                <View style={s.greeting}>
                  <Text accessibilityRole="header" style={[type.section, { color: palette.ink }]}>Halo, Rama!</Text>
                  <Text style={[type.caption, { color: palette.muted }]}>Selamat datang di Financuy</Text>
                </View>
              </View>
              <View style={s.hero} testID="soft-hero">
                <Shape path={heroContour} stops={reference ? palette.heroReference : palette.hero}
                  width={350} height={170} gradientEnd="90%" />
                {!large && !long && (
                  <Image source={fox} testID="soft-fox" style={[s.heroFox, narrow && s.narrowFox]} resizeMode="contain"
                    accessible={false} aria-hidden />
                )}
                <View style={[s.heroText, !(large || long) && { paddingRight: narrow ? 83 : 120 }]}>
                  <View style={s.balanceLabel}>
                    <Text style={[type.action, wrap, { color: palette.white }]}>Total saldo</Text>
                    <Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Sembunyikan saldo' : 'Tampilkan saldo'}
                      onPress={() => setVisible(!visible)}
                      style={({ pressed }) => [s.eye, pressed && s.pressed]}>
                      <Icon name={visible ? 'eye' : 'eye-off'} size={18} color={palette.white} />
                    </Pressable>
                  </View>
                  <Text testID="soft-balance" selectable={visible} aria-live="polite"
                    accessibilityLabel={visible ? undefined : 'Saldo disembunyikan'}
                    style={[type.hero, wrap, narrow && !large && s.narrowBalance, { color: palette.white }]}>
                    {visible ? balance : 'Rp ••••••••'}
                  </Text>
                </View>
                <View style={[s.metrics, (large || long) && s.stack]}>
                  <Metric label="Pemasukan" tone="income" icon="arrow-down-left" palette={palette} masked={!visible}
                    amount={currentMonth.income * flowMultiplier} />
                  <Metric label="Pengeluaran" tone="expense" icon="arrow-up-right" palette={palette} masked={!visible}
                    amount={currentMonth.expense * flowMultiplier} />
                </View>
              </View>
              <SectionHeading title="Aksi cepat" action="Lihat semua" palette={palette}
                style={s.quickHeading} onPress={() => setPanel('Aksi cepat')} />
              <QuickActions palette={palette} columns={large || narrow ? 2 : 4} onSelect={setPanel} />
              <SectionHeading title="Arus kas bulanan" action="Detail" palette={palette}
                style={!large && s.chartHeading} linkStyle={!large && s.chartLink}
                onPress={() => setPanel('Arus kas bulanan')} />
              <CashChart palette={palette} reference={reference} stacked={large} />
              <SectionHeading title="Aktivitas terbaru" action="Lihat semua" palette={palette}
                style={!large && s.activityHeading} onPress={() => setPanel('Aktivitas terbaru')} />
              <ActivityList palette={palette} stacked={large || long} multiplier={flowMultiplier} />
            </ScrollView>
            {width > 0 && <SoftDock palette={palette} width={width} safeBottom={web ? 0 : insets.bottom} scale={scale}
              onSelect={(label) => { if (label !== 'Beranda') setPanel(label); }}
              onAdd={() => setPanel('Tambah transaksi')} />}
            {web && <View {...safe('bottom')} style={{ backgroundColor: palette.dock }} />}
          </>
        )}
      </View>
      {panel && <PreviewPanel key={panel} panel={panel} palette={palette} scheme={scheme} select={select}
        reference={reference} onSelect={setPanel} onClose={() => setPanel(undefined)} />}
    </View>
  );
}

function Metric({ label, tone, icon, palette, amount, masked }: {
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

function QuickActions({ palette, columns, onSelect }: {
  palette: SoftPalette; columns: 2 | 4; onSelect: (label: Action) => void;
}) {
  return (
    <View testID="soft-actions" style={s.actions}>
      {Array.from({ length: actions.length / columns }, (_, row) => (
        <View key={row} style={s.actionRow}>
          {actions.slice(row * columns, (row + 1) * columns).map(({ label, tone, icon }) => {
            const tint = toneFor(palette, tone);
            return (
              <Pressable key={label} accessibilityRole="button" accessibilityLabel={label}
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

function ActivityList({ palette, stacked, multiplier = 1 }: {
  palette: SoftPalette; stacked: boolean; multiplier?: number;
}) {
  return (
    <View style={s.rows} testID="soft-activity">
      {activities.map(({ name, time, amount }) => {
        const isIncome = amount > 0;
        const tint = toneFor(palette, isIncome ? 'income' : 'expense');
        return (
          <View key={name} style={[s.activity, { backgroundColor: palette.panel }]}>
            <View style={[s.activityIcon, { backgroundColor: tint.fill }]}>
              <Icon name={isIncome ? 'arrow-down-left' : 'arrow-up-right'} color={tint.ink} size={20} />
            </View>
            <View style={[s.entry, stacked && s.stack]}>
              <View style={s.entryText}>
                <Text style={[type.amount, { color: palette.ink }]}>{name}</Text>
                <Text style={[type.caption, { color: palette.muted }]}>{time}</Text>
              </View>
              <Text testID="soft-money" style={[type.amount, s.alignEnd, wrap,
                { color: isIncome ? palette.income : palette.ink }]}>
                {isIncome ? '+' : '−'}{formatRupiah(Math.abs(amount) * multiplier)}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

function PreviewPanel({ panel, palette, scheme, select, reference, onSelect, onClose }: {
  panel: Panel; palette: SoftPalette; scheme: 'light' | 'dark'; select: (scheme: 'light' | 'dark') => void;
  reference: boolean; onSelect: (panel: Panel) => void; onClose: () => void;
}) {
  const [metric, setMetric] = useState<SeriesKey>('net');
  const description = actionDescriptions[panel as keyof typeof actionDescriptions];
  const showChart = panel === 'Arus kas bulanan' || panel === 'Statistik';
  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose}>
      <View style={s.overlay}>
        <View role="dialog" aria-label={panel} accessibilityViewIsModal
          style={[s.dialog, { backgroundColor: palette.canvas }]}>
          <ScrollView contentContainerStyle={s.dialogContent}>
            <Text accessibilityRole="header" style={[type.title, { color: palette.ink }]}>{panel}</Text>
            {description && <Text style={[type.body, { color: palette.muted }]}>{description}</Text>}
            {panel === 'Aksi cepat' && <QuickActions palette={palette} columns={2} onSelect={onSelect} />}
            {panel === 'Aktivitas terbaru' && <ActivityList palette={palette} stacked />}
            {showChart && (
              <>
                <Segments items={series} selected={metric} onSelect={setMetric} palette={palette} />
                <CashChart palette={palette} metric={metric} reference={reference} stacked full />
              </>
            )}
            {panel === 'Statistik' && (
              <>
                <SpendingDonut slices={spending} palette={palette} reference={reference} />
                <ProgressBar label="Laptop baru" value={3_100_000} target={5_000_000} palette={palette}>
                  <Text style={[type.caption, { color: palette.muted }]}>
                    {formatRupiah(3_100_000)} dari {formatRupiah(5_000_000)} · 62%
                  </Text>
                </ProgressBar>
              </>
            )}
            {panel === 'Dompet' && (
              <Text style={[type.body, { color: palette.ink }]}>Saldo contoh: {formatRupiah(27_349_500)}</Text>
            )}
            {panel === 'Profil' && (
              <>
                <Text style={[type.body, { color: palette.muted }]}>
                  Pratinjau memakai Fluent Fox 3D dari Microsoft sebagai kandidat maskot.
                </Text>
                <PanelButton label={scheme === 'dark' ? 'Tema terang' : 'Tema gelap'} palette={palette}
                  onPress={() => select(scheme === 'dark' ? 'light' : 'dark')} />
                <PanelButton label="Lisensi aset" palette={palette} onPress={() => onSelect('Lisensi aset')} />
              </>
            )}
            {panel === 'Lisensi aset' && Object.entries(notices).map(([name, notice]) => (
              <Text key={name} selectable style={[type.caption, wrap, { color: palette.ink }]}>{notice}</Text>
            ))}
            <PanelButton label="Tutup" palette={palette} onPress={onClose} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function PanelButton({ label, palette, onPress }: { label: string; palette: SoftPalette; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [s.panelButton, { backgroundColor: palette.accent }, pressed && s.pressed]}>
      <Text style={[type.action, s.center, { color: palette.ctaInk }]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  frame: { flex: 1, width: '100%', maxWidth, alignSelf: 'center' },
  status: { padding: space.edge },
  content: { paddingHorizontal: space.edge, paddingBottom: space.small },
  header: { marginTop: 9, flexDirection: 'row', gap: 10, alignItems: 'center', minHeight: 48 },
  avatar: { width: 48, height: 48 },
  greeting: { flex: 1, minWidth: 0 },
  hero: { marginTop: 19, minHeight: 170, justifyContent: 'space-between',
    paddingHorizontal: space.control, paddingTop: 12, paddingBottom: 10, gap: space.control },
  heroFox: { position: 'absolute', width: 125, height: 133, right: 0, top: 1 },
  narrowFox: { width: 83, height: 110 },
  heroText: { paddingLeft: 4, minWidth: 0 },
  balanceLabel: { flexDirection: 'row', alignItems: 'center', minHeight: minimumTarget, gap: 1, marginTop: -2, marginBottom: -8 },
  eye: { height: minimumTarget, width: minimumTarget, alignItems: 'center', justifyContent: 'center' },
  narrowBalance: { fontSize: 25, lineHeight: 32 },
  metrics: { flexDirection: 'row', gap: 6 },
  stack: { flexDirection: 'column', gap: space.hair },
  metric: { flex: 1, minWidth: 0, minHeight: 45, borderRadius: radius.pill, paddingVertical: 5,
    paddingHorizontal: 6, flexDirection: 'row', alignItems: 'center', gap: 5 },
  metricText: { flex: 1, minWidth: 0 },
  badge: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  quickHeading: { marginTop: space.small },
  actions: { gap: 9 },
  actionRow: { flexDirection: 'row', gap: 9 },
  actionCard: { flex: 1, minWidth: minimumTarget, minHeight: 73, borderRadius: radius.panel, alignItems: 'center',
    justifyContent: 'space-between', paddingVertical: 10, paddingHorizontal: 2, gap: space.small },
  chartHeading: { zIndex: 1 },
  chartLink: { marginBottom: -6, alignSelf: 'flex-start' },
  activityHeading: { marginTop: -10, marginBottom: -5, zIndex: 1 },
  activity: { minHeight: 64, flexDirection: 'row', borderRadius: radius.row, padding: 10, gap: 11, alignItems: 'center' },
  activityIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  rows: { gap: space.hair },
  entry: { flex: 1, flexDirection: 'row', gap: space.small, alignItems: 'center', minWidth: 0 },
  entryText: { flex: 1, minWidth: 0 },
  alignEnd: { textAlign: 'right' },
  center: { textAlign: 'center' },
  pressed: { opacity: 0.72 },
  overlay: { flex: 1, justifyContent: 'center', padding: space.edge, backgroundColor: '#171532A0' },
  dialog: { width: '100%', maxWidth: 420, maxHeight: '86%', borderRadius: radius.panel, alignSelf: 'center' },
  dialogContent: { padding: space.edge, gap: space.control },
  panelButton: { minHeight: minimumTarget, borderRadius: radius.segment, justifyContent: 'center', padding: space.small },
});
