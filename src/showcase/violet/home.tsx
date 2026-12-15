import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { HomeIcon } from '../../components/HomeIcon';
import { formatRupiah } from '../../utils/rupiah';
import { useShowcaseTheme } from '../appearance';
import { VioletArtwork } from './artwork';
import { ActionCard, ConcaveNavigation, OrganicCard, SectionHeading, Shape, SummaryCard } from './components';
import { monthlyFlow, sparkline } from './flow';
import { dock, organic } from './geometry';
import { maxWidth, safe, useVioletFonts, web, wrap } from './runtime';
import { gradients, minimumTarget, radii, space, type, violetTreatment } from './theme';
import './insets';

const previewMessages: Record<string, string> = {
  Notifikasi: 'Belum ada notifikasi pada buku contoh.',
  Detail: 'Ringkasan dihitung dari tujuh interval sintetis pada Desember 2026.',
  Pemasukan: 'Pratinjau aksi untuk mencatat pemasukan.',
  Pengeluaran: 'Pratinjau aksi untuk mencatat pengeluaran.',
  Transfer: 'Pratinjau aksi untuk memindahkan saldo antar dompet.',
  'Tambah transaksi': 'Pratinjau aksi untuk membuka pencatatan transaksi.',
};
const cardPlusPath = 'M25 0a25 25 0 1 0 0 50a25 25 0 1 0 0-50z';

export function VioletHome() {
  const { scheme } = useShowcaseTheme();
  const { kontras, teks, nominal } =
    useLocalSearchParams<{ kontras?: string; teks?: string; nominal?: string }>();
  const [loaded, error] = useVioletFonts();
  const [visible, setVisible] = useState(true);
  const [panel, setPanel] = useState('');
  const [width, setWidth] = useState(0);
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const scale = Math.max(fontScale, teks === 'besar' ? 1.5 : 1);
  const long = nominal === 'panjang';
  const stacked = scale > 1.25 || long;
  const candidate = kontras === 'kandidat';
  const flowMultiplier = long ? 10_000_000 : 1;
  const { palette, incomeActionInk } = violetTreatment(scheme, candidate);
  const incomeTrend = palette.homeAccent;
  const expenseTrend = scheme === 'light' && !candidate ? palette.incomeAction : palette.expense;
  const openAdd = () => setPanel('Tambah transaksi');
  const balance = formatRupiah(long ? Number.MAX_SAFE_INTEGER : 27_349_500);

  return (
    <View {...safe('home')} style={[s.root, { backgroundColor: palette.canvas }, !web && {
      paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right,
    }]}>
      <View style={s.frame} testID="violet-home" onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {!loaded ? (
          <Text accessibilityLiveRegion="polite" style={[s.status, { color: palette.ink }]}>
            {error ? 'Lato gagal dimuat.' : 'Memuat Lato…'}
          </Text>
        ) : (
          <>
            <ScrollView style={s.root} testID="violet-home-scroll" contentInsetAdjustmentBehavior="never"
              automaticallyAdjustContentInsets={false} automaticallyAdjustsScrollIndicatorInsets={false}
              contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
              <View style={s.header}>
                <View style={s.greeting}>
                  <Text style={[type.greeting, s.greetingLine, { color: palette.greeting }]}>Halo, Rama</Text>
                  <Text accessibilityRole="header" style={[type.welcome, s.welcomeLine, { color: palette.ink }]}>
                    Selamat datang!
                  </Text>
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel="Notifikasi" onPress={() => setPanel('Notifikasi')}
                  style={({ pressed }) => [s.alert, { backgroundColor: palette.homeControl }, pressed && s.pressed]}>
                  <Svg width={24} height={24} viewBox="0 0 24 24" accessible={false} aria-hidden>
                    <Path d="M6 10a6 6 0 0 1 12 0v5l2 3H4l2-3zM10 21h4" fill="none" stroke={incomeTrend}
                      strokeWidth={1.65} strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                </Pressable>
              </View>
              <View style={s.balanceSection}>
                <OrganicCard palette={palette} stacked={stacked} stops={gradients.hero[scheme]}
                  artwork={<VioletArtwork motif="stack" />}
                  decoration={<BalanceRings />}
                  illustrationWidth={Math.min(organic.artworkWidth, Math.max(86, (width - 2 * space.gutter) * organic.artworkWidth / organic.width))}
                  style={s.organic} contentStyle={s.balanceContent}
                  artworkStyle={!stacked && s.balanceArtwork}>
                  <View style={s.balanceLabelRow}>
                    <Text style={[type.label, { color: palette.balanceLabel }]}>Total saldo</Text>
                    <Pressable accessibilityRole="button"
                      accessibilityLabel={visible ? 'Sembunyikan saldo' : 'Tampilkan saldo'}
                      onPress={() => setVisible(!visible)} style={({ pressed }) => [s.eye, pressed && s.pressed]}>
                      <HomeIcon name={visible ? 'eye' : 'eyeOff'} size={16} color={palette.balanceLabel} />
                    </Pressable>
                  </View>
                  <Text selectable={visible} testID="violet-home-balance" aria-live="polite" accessibilityLiveRegion="polite"
                    accessibilityLabel={visible ? undefined : 'Saldo disembunyikan'}
                    style={[type.hero, wrap, s.balanceValue, !stacked && width > 0 && width < 360 && { fontSize: 22 },
                      { color: palette.onHero }]}>{visible ? balance : 'Rp ••••••••'}</Text>
                  <Text style={[type.caption, { color: palette.onHeroMuted }]}>Desember 2026</Text>
                </OrganicCard>
                <Pressable accessibilityRole="button" accessibilityLabel="Tambah transaksi dari kartu saldo"
                  onPress={openAdd} style={({ pressed }) => [s.balancePlus, pressed && s.pressed]}>
                  <Shape path={cardPlusPath} stops={gradients.balanceAction} width={50} height={50} />
                  <View style={s.plusIcon}><HomeIcon name="plus" size={24} color={palette.onHero} /></View>
                </Pressable>
              </View>
              <View style={s.actionHeading}><SectionHeading palette={palette}>Aksi cepat</SectionHeading></View>
              <ScrollView horizontal testID="violet-home-carousel" showsHorizontalScrollIndicator={false} style={s.carousel}
                contentContainerStyle={s.actions}>
                <ActionCard title="Pemasukan" artwork="income" illustration={<VioletArtwork motif="income" />}
                  fill={[palette.incomeAction, palette.incomeAction]} tint={incomeActionInk}
                  onPress={() => setPanel('Pemasukan')} />
                <ActionCard title="Pengeluaran" artwork="expense" illustration={<VioletArtwork motif="expense" />}
                  fill={[palette.expenseAction, palette.expenseAction]} tint={palette.onHero}
                  onPress={() => setPanel('Pengeluaran')} />
                <ActionCard title="Transfer" artwork="transfer" illustration={<VioletArtwork motif="transfer" />}
                  fill={gradients.transfer} tint={palette.transferInk} onPress={() => setPanel('Transfer')} />
              </ScrollView>
              <View style={s.cashFlow}>
                <View style={s.cashHeading}>
                  <View style={s.greeting}><SectionHeading palette={palette}>Arus kas bulan ini</SectionHeading></View>
                  <Pressable accessibilityRole="button" accessibilityLabel="Detail arus kas" onPress={() => setPanel('Detail')}
                    style={({ pressed }) => [s.details, pressed && s.pressed]}>
                    <Text style={[type.smallLabel, { color: incomeTrend }]}>Detail</Text>
                  </Pressable>
                </View>
                <View style={[s.summaries, stacked && s.stack]}>
                  {monthlyFlow.map((series, index) => (
                    <SummaryCard key={series.label} title={series.label} palette={palette} compact={!stacked && width > 0 && width < 350}
                      amount={formatRupiah(series.total * flowMultiplier)}
                      trend={<Sparkline label={series.label} values={series.values.map((amount) => amount * flowMultiplier)}
                        color={index === 0 ? incomeTrend : expenseTrend} />} />
                  ))}
                </View>
              </View>
            </ScrollView>
            {width > 0 && (
              <View style={s.dockOverhang} pointerEvents="box-none">
                <ConcaveNavigation width={width} palette={{ ...palette, dockSelected: palette.homeDockSelected }} scale={scale}
                  bottomInset={web ? 0 : insets.bottom} selected="Beranda"
                  onSelect={(destination) => { if (destination !== 'Beranda') setPanel(destination); }} onAdd={openAdd} />
              </View>
            )}
            {web && <View {...safe('bottom')} style={{ backgroundColor: palette.dock }} />}
          </>
        )}
      </View>
      <Modal visible={!!panel} transparent animationType="none" onRequestClose={() => setPanel('')}>
        <View style={s.modal}>
          <View role="dialog" aria-label={panel} accessibilityViewIsModal style={[s.dialog, { backgroundColor: palette.surface }]}>
            <Text accessibilityRole="header" style={[type.section, { color: palette.ink }]}>{panel}</Text>
            <Text style={[type.body, { color: palette.ink }]}>
              {previewMessages[panel] ?? 'Pratinjau tujuan navigasi dari Beranda Violet.'}
            </Text>
            <Pressable accessibilityRole="button" onPress={() => setPanel('')}
              style={[s.close, { backgroundColor: palette.primary }]}>
              <Text style={[type.label, { color: palette.onHero }]}>Tutup</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function BalanceRings() {
  return (
    <Svg viewBox="0 0 184 184" width={184} height={184} style={s.rings}
      aria-hidden accessible={false} pointerEvents="none">
      {[{ radius: 83, opacity: 0.07 }, { radius: 63, opacity: 0.095 }, { radius: 43, opacity: 0.12 }]
        .map(({ radius, opacity }) => (
          <Circle key={radius} cx={92} cy={92} r={radius} fill="none" stroke="#B8A0F7"
            strokeOpacity={opacity} strokeWidth={18} />
        ))}
    </Svg>
  );
}

function Sparkline({ label, values, color }: { label: string; values: readonly number[]; color: string }) {
  const description = `Tren ${label.toLowerCase()}, tujuh interval Desember: ${values.map(formatRupiah).join(', ')}`;
  return (
    <View role="img" accessible accessibilityLabel={description} testID="violet-sparkline">
      <Svg width={70} height={30} viewBox="0 0 70 30" accessible={false} aria-hidden>
        <Path d={sparkline(values)} fill="none" stroke={color} strokeWidth={2.4}
          strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  frame: { flex: 1, width: '100%', maxWidth, alignSelf: 'center' },
  status: { padding: space.gutter },
  scrollContent: { paddingBottom: 16 },
  header: { marginTop: 10, marginHorizontal: space.gutter, flexDirection: 'row', gap: space.small, alignItems: 'flex-start' },
  greeting: { flex: 1, minWidth: 0 },
  greetingLine: { lineHeight: 28 },
  welcomeLine: { lineHeight: 36 },
  alert: { marginTop: 9, width: minimumTarget, height: minimumTarget, borderRadius: radii.control,
    alignItems: 'center', justifyContent: 'center' },
  balanceSection: { marginTop: 50.74, paddingHorizontal: space.gutter },
  organic: { marginTop: 0, marginBottom: 0, justifyContent: 'flex-start' },
  balanceContent: { paddingTop: 27, gap: 0 },
  balanceArtwork: { top: -26.03, right: -9.81 },
  rings: { position: 'absolute', top: -12.74, right: -18 },
  balanceLabelRow: { minHeight: 44, marginVertical: -13, flexDirection: 'row', alignItems: 'center', columnGap: 3 },
  eye: { width: minimumTarget, minHeight: minimumTarget, alignItems: 'center', justifyContent: 'center' },
  balanceValue: { marginTop: 10, marginBottom: 6 },
  balancePlus: { position: 'absolute', left: 55, bottom: -14, width: 50, height: 50, borderRadius: 25,
    alignItems: 'center', justifyContent: 'center', boxShadow: '0px 3px 0px #50265D' },
  plusIcon: { zIndex: 1 },
  actionHeading: { marginTop: 44, marginHorizontal: space.gutter },
  carousel: { marginTop: 18, flexGrow: 0 },
  actions: { paddingTop: 12, paddingHorizontal: space.gutter, gap: space.pair },
  cashFlow: { marginTop: 25, paddingHorizontal: space.gutter },
  cashHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.small, minHeight: minimumTarget, marginVertical: -9 },
  details: { minWidth: minimumTarget, minHeight: minimumTarget, justifyContent: 'center', alignItems: 'flex-end' },
  summaries: { marginTop: 15, flexDirection: 'row', gap: space.pair },
  stack: { flexDirection: 'column' },
  dockOverhang: { marginTop: -dock.overhang },
  modal: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: space.gutter, backgroundColor: '#100A2B99' },
  dialog: { width: '100%', maxWidth: 380, borderRadius: radii.panel, padding: space.content, gap: space.pair },
  close: { minHeight: minimumTarget, borderRadius: radii.control, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
});
