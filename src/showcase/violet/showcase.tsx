import { useFonts } from 'expo-font';
import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatRupiah } from '../../utils/rupiah';
import { useShowcaseTheme } from '../appearance';
import { ActionCard, ConcaveNavigation, OrganicCard, SectionHeading, SummaryCard, type Destination } from './components';
import { organic } from './geometry';
import { contrastCandidate, gradients, minimumTarget, palettes, radii, space, type, type Palette } from './theme';
import './insets';

const fonts = {
  Lato400: require('./fonts/Lato-Regular.ttf'),
  Lato700: require('./fonts/Lato-Bold.ttf'),
  Lato900: require('./fonts/Lato-Black.ttf'),
};
const maxWidth = 520;
const wrap = { flexShrink: 1, ...Platform.select({ web: { overflowWrap: 'anywhere' as const } }) };
const web = Platform.OS === 'web';
const safe = (zone: 'frame' | 'bottom') => web ? { dataSet: { violetSafe: zone } } : {};

export function VioletShowcase() {
  const { scheme, select } = useShowcaseTheme();
  const { teks, nominal } = useLocalSearchParams<{ teks?: string; nominal?: string }>();
  const [loaded, error] = useFonts(fonts);
  const [candidate, setCandidate] = useState(false);
  const [selected, setSelected] = useState<Destination>('Beranda');
  const [feedback, setFeedback] = useState('');
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const [width, setWidth] = useState(0);
  const scale = Math.max(fontScale, teks === 'besar' ? 1.5 : 1);
  const long = nominal === 'panjang';
  const baseline = palettes[scheme];
  const preview = candidate && scheme === 'light';
  const palette = preview ? { ...baseline, ...contrastCandidate } : baseline;
  const stacked = scale > 1.25 || long;
  const balance = long ? 9_007_199_254_740_991 : 27_349_500;
  const income = long ? 987_654_321_012_345 : 22_700_000;
  const expense = long ? -101_101_101_101_101 : 9_115_500;

  return (
    <View {...safe('frame')} style={[s.root, { backgroundColor: palette.canvas }, !web && {
      paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right,
    }]}>
      <View style={s.frame} testID="violet-frame" onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        <ScrollView style={s.root} testID="violet-scroll" contentInsetAdjustmentBehavior="never"
          automaticallyAdjustContentInsets={false} automaticallyAdjustsScrollIndicatorInsets={false}>
          <View style={s.header}>
            <Text style={[type.greeting, { color: palette.greeting }]}>Financuy</Text>
            <Text accessibilityRole="header" style={[type.welcome, { color: palette.ink }]}>Violet Fintech V2.0</Text>
            <View style={s.toolbar}>
              <Control palette={palette} onPress={() => select(scheme === 'dark' ? 'light' : 'dark')}>
                {scheme === 'dark' ? 'Tema terang' : 'Tema gelap'}
              </Control>
              <Control palette={palette} onPress={() => setCandidate(!candidate)} selected={candidate}>
                Uji kontras
              </Control>
              <Control palette={palette} onPress={() => router.dismissTo('/')}>Showcase</Control>
            </View>
            {candidate && <Text style={[type.caption, { color: palette.muted }]}>
              Kandidat kontras · belum disetujui
            </Text>}
          </View>
          {!loaded ? (
            <Text style={[s.header, { color: palette.ink }]} accessibilityLiveRegion="polite">
              {error ? 'Lato gagal dimuat.' : 'Memuat Lato…'}
            </Text>
          ) : (
            <>
              <View style={s.section}>
                <OrganicCard palette={palette} artwork="Placeholder ilustrasi koin" stacked={stacked}
                  illustrationWidth={Math.min(organic.artworkWidth, Math.max(88, (width - 52) * 0.38))}
                  stops={gradients.hero[scheme]}>
                  <Text style={[type.smallLabel, { color: palette.balanceLabel }]}>Total saldo</Text>
                  <Text selectable testID="violet-money" style={[type.hero, wrap, !stacked && width < 360 && { fontSize: 22 },
                    { color: palette.onHero }]}>{formatRupiah(balance)}</Text>
                  <Text style={[type.caption, { color: palette.onHeroMuted }]}>Desember 2026</Text>
                </OrganicCard>
              </View>
              <View style={s.section}>
                <SectionHeading palette={palette}>Aksi cepat</SectionHeading>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.actions}>
                <ActionCard title="Pemasukan" artwork="income" fill={[baseline.incomeAction, baseline.incomeAction]}
                  tint={candidate ? contrastCandidate.actionInk : palette.onHero}
                  onPress={() => setFeedback('Pemasukan dipilih dalam contoh.')} />
                <ActionCard title="Pengeluaran" artwork="expense" fill={[palette.expenseAction, palette.expenseAction]}
                  tint={palette.onHero} onPress={() => setFeedback('Pengeluaran dipilih dalam contoh.')} />
                <ActionCard title="Transfer" artwork="transfer" fill={gradients.transfer}
                  tint={palette.transferInk} onPress={() => setFeedback('Transfer dipilih dalam contoh.')} />
              </ScrollView>
              <View style={s.section}>
                <SectionHeading palette={palette}>Arus kas bulan ini</SectionHeading>
                <View style={[s.summaries, stacked && s.stack]}>
                  <SummaryCard title="Pemasukan" amount={formatRupiah(income)} palette={palette} />
                  <SummaryCard title="Pengeluaran" amount={formatRupiah(expense)} palette={palette} />
                </View>
              </View>
              <View style={s.section}>
                <SectionHeading palette={palette}>Perbandingan kontras</SectionHeading>
                <View style={[s.contrastSample, { backgroundColor: palette.surface }]}>
                  <Text style={[type.body, { color: palette.muted }]}>Cari transaksi</Text>
                </View>
                <View style={s.series}>
                  <View style={[s.bar, { backgroundColor: palette.expense }]} />
                  <Text style={[type.caption, { color: palette.ink }]}>Seri pengeluaran</Text>
                </View>
                <Text accessibilityLiveRegion="polite" testID="violet-feedback"
                  style={[type.caption, { color: palette.ink }]}>{feedback}</Text>
              </View>
            </>
          )}
        </ScrollView>
        {width > 0 && loaded && (
          <ConcaveNavigation width={width} palette={palette} scale={scale} bottomInset={web ? 0 : insets.bottom}
            selected={selected} onSelect={(value) => { setSelected(value); setFeedback(value + ' dipilih dalam contoh.'); }}
            onAdd={() => setFeedback('Tambah transaksi dipilih dalam contoh.')} />
        )}
        {web && <View {...safe('bottom')} style={{ backgroundColor: palette.dock }} />}
      </View>
    </View>
  );
}

function Control({ children, palette, onPress, selected }: {
  children: ReactNode;
  palette: Palette;
  onPress: () => void;
  selected?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={selected === undefined ? undefined : { selected }}
      aria-pressed={selected} onPress={onPress}
      style={({ pressed }) => [s.control, { backgroundColor: selected ? palette.primary : palette.control },
        pressed && { opacity: 0.7 }]}>
      <Text style={[type.label, { color: selected ? palette.onHero : palette.ink }]}>{children}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  frame: { flex: 1, width: '100%', maxWidth, alignSelf: 'center' },
  header: { paddingHorizontal: space.gutter, paddingTop: space.content, gap: space.tight },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', gap: space.small, marginTop: space.small },
  control: { minHeight: minimumTarget, minWidth: minimumTarget, borderRadius: radii.control,
    paddingHorizontal: space.control, justifyContent: 'center', alignItems: 'center' },
  section: { marginTop: space.pair, paddingHorizontal: space.gutter, gap: space.small },
  actions: { paddingHorizontal: space.gutter, gap: space.pair, paddingTop: space.control },
  summaries: { flexDirection: 'row', gap: space.pair },
  stack: { flexDirection: 'column' },
  contrastSample: { borderRadius: radii.summary, padding: space.control },
  series: { flexDirection: 'row', gap: space.small, alignItems: 'center' },
  bar: { width: 19, height: 30, borderRadius: 5 },
});
