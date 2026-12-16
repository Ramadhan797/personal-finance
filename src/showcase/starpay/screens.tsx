import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SoftDock, type DockItem } from '../../design/soft-playful/components';
import { Icon } from './icons';
import { useSoftInsets } from '../../design/soft-playful/insets';
import { summarize } from '../../domain/summary';
import { formatRupiah } from '../../utils/rupiah';
import { useShowcaseTheme } from '../appearance';
import { Breakdown, SpendingTrend } from './chart';
import { BalanceSummary, Copy, Heading, MetricPair, PrimaryButton, QuickAction,
  Segments, TransactionRow, WalletCard, WalletCarousel } from './components';
import { categories, entries, goal, month, report, wallets } from './fixtures';
import { geometry as g, palettes, type, useJakarta, type Palette } from './theme';

const totals = summarize(entries, wallets.map(({ id, name, opening }) =>
  ({ id, name, opening, icon: '', color: '', type: 'cash', archived: 0, created_at: 0, updated_at: 0 })));
const available = totals.balance - wallets.reduce((n, wallet) => n + wallet.reserved, 0);
const periods = [{ value: 'month', label: 'Desember' }, { value: 'last', label: 'November' }] as const;
const actions = [
  { label: 'Pemasukan', icon: 'arrow-down-left' },
  { label: 'Pengeluaran', icon: 'arrow-up-right' },
  { label: 'Transfer', icon: 'arrow-left-right' },
  { label: 'Jadwal', icon: 'calendar-days' },
] as const;

export function StarpayHome() { return <App screen="Beranda" />; }
export function StarpayStatistics() { return <App screen="Statistik" />; }

function App({ screen }: { screen: 'Beranda' | 'Statistik' }) {
  const theme = useShowcaseTheme();
  const [loaded, error] = useJakarta();
  const [width, setWidth] = useState(0);
  const [panel, setPanel] = useState('');
  const insets = useSoftInsets();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const walletY = useRef(0);
  const { fontScale } = useWindowDimensions();
  const { fokus } = useLocalSearchParams<{ fokus?: string }>();
  const palette = palettes[theme.scheme];
  const home = screen === 'Beranda';
  const stacked = fontScale > 1.25 || (width > 0 && width < 345);

  function onDock(item: DockItem) {
    if (item === 'Profil') setPanel('Tampilan pratinjau');
    if (item === 'Statistik' && home) router.navigate('/r3-statistics');
    if (item === 'Beranda' && !home) router.navigate('/r3-home');
    if (item === 'Dompet') {
      if (home) scroll.current?.scrollTo({ y: walletY.current, animated: false });
      else router.navigate({ pathname: '/r3-home', params: { fokus: 'dompet' } });
    }
  }

  return (
    <View style={[s.root, { backgroundColor: palette.canvas, paddingTop: insets.top,
      paddingLeft: insets.left, paddingRight: insets.right }]}>
      <View style={s.frame} onLayout={(event) => setWidth(event.nativeEvent.layout.width)} testID="r3-frame">
        {!loaded ? <Copy palette={palette}>{error ? 'Plus Jakarta Sans gagal dimuat.' : 'Memuat Plus Jakarta Sans…'}</Copy> : (
          <>
            <ScrollView ref={scroll} testID="r3-scroll" style={s.root}
              contentContainerStyle={[s.content, { gap: home ? 14 : 24 }]}
              contentInsetAdjustmentBehavior="never" automaticallyAdjustContentInsets={false}
              automaticallyAdjustsScrollIndicatorInsets={false}>
              <View style={s.header}>
                <View style={s.fill}>
                  <Copy palette={palette} style={[type.small, { color: palette.muted }]}>Financuy · Data demonstrasi</Copy>
                  <Heading palette={palette} size={type.h3}>{screen}</Heading>
                </View>
                {home && (
                  <Pressable accessibilityRole="button" accessibilityLabel="Kalender" onPress={() => setPanel('Jadwal')}
                    style={[s.smallButton, { backgroundColor: palette.panel }]}>
                    <Icon name="calendar-days" color={palette.transfer} size={22} />
                  </Pressable>
                )}
              </View>
              {home ? (
                <>
                  <View style={s.walletSection} onLayout={(event) => {
                    walletY.current = event.nativeEvent.layout.y;
                    if (fokus === 'dompet') scroll.current?.scrollTo({ y: walletY.current, animated: false });
                  }}>
                    <BalanceSummary total={totals.balance} available={available} palette={palette} />
                    <Copy palette={palette} style={[type.small, { color: palette.muted }]}>Geser untuk melihat dompet lainnya</Copy>
                    <WalletCarousel>
                      {wallets.map((wallet) => {
                        const balance = totals.balances.get(wallet.id) ?? 0;
                        return <WalletCard key={wallet.id} name={wallet.name} variant={wallet.variant}
                          balance={balance} available={balance - wallet.reserved} />;
                      })}
                    </WalletCarousel>
                  </View>
                  <View style={[s.section, s.homeGroup]}>
                    <Heading palette={palette}>Arus kas Desember</Heading>
                    <MetricPair income={month.income} expense={month.expense} palette={palette} stack={stacked} />
                  </View>
                  <View style={[s.section, s.homeGroup]}>
                    <Heading palette={palette}>Aksi cepat</Heading>
                    <View style={s.actions}>
                      {actions.map(({ label, icon }) => (
                        <QuickAction wide={stacked} key={label} label={label} icon={icon} palette={palette} onPress={() => setPanel(label)} />
                      ))}
                    </View>
                  </View>
                  <View style={s.section}>
                    <Heading palette={palette}>Transaksi terbaru</Heading>
                    {entries.slice(0, 4).map((entry) => <TransactionRow key={entry.id} entry={entry} palette={palette} />)}
                  </View>
                </>
              ) : <Statistics palette={palette} stack={stacked} />}
            </ScrollView>
            {width > 0 && (
              <SoftDock demo current={screen} labelStyle={type.nav}
                renderIcon={(name, color, active) => (
                  <Icon name={active && name === 'chart-no-axes-column' ? 'statistik-active' : name}
                    color={color} size={name === 'plus' ? 28 : 24} />
                )}
                palette={{ dock: '#212946', dockSelected: '#E8D9EC', dockIdle: '#CDD2E4', white: '#FFFFFF' }}
                width={width} safeBottom={insets.bottom} scale={fontScale}
                onSelect={onDock} onAdd={() => setPanel('Tambah transaksi contoh')} />
            )}
          </>
        )}
      </View>
      {!!panel && (
        <Modal visible transparent onRequestClose={() => setPanel('')}>
          <View style={s.overlay}>
            <View role="dialog" aria-label={panel} accessibilityViewIsModal
              style={[s.dialog, { backgroundColor: palette.canvas }]}>
              <ScrollView contentContainerStyle={s.section}>
                <Heading palette={palette}>{panel}</Heading>
                {panel === 'Tampilan pratinjau' ? (
                  <Segments label="Tema" palette={palette} selected={theme.scheme} onSelect={theme.select}
                    options={[{ value: 'light', label: 'Terang' }, { value: 'dark', label: 'Gelap' }]} />
                ) : (
                  <Copy palette={palette}>{panel === 'Jadwal'
                    ? 'Contoh agenda · Tagihan internet, 10 Januari 2027 WIB.'
                    : 'Pratinjau tindakan pada buku demonstrasi.'}</Copy>
                )}
                <PrimaryButton title="Tutup" onPress={() => setPanel('')} palette={palette} />
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

function Statistics({ palette, stack }: { palette: Palette; stack: boolean }) {
  const [period, setPeriod] = useState<'month' | 'last'>('month');
  const [wallet, setWallet] = useState('');
  const [category, setCategory] = useState('');
  const walletOptions = [{ value: '', label: 'Semua dompet' }, ...wallets.map(({ id, name }) => ({ value: id, label: name }))];
  const categoryOptions = [{ value: '', label: 'Semua kategori' }, ...categories.map(({ id, name }) => ({ value: id, label: name }))];
  const data = report(period, wallet, category);
  const goalPercent = 100 * goal.value / goal.target;

  return (
    <>
      <View style={s.section}>
        <Segments label="Periode" palette={palette} selected={period} onSelect={setPeriod} options={periods} />
        <View style={s.filters}>
          <Filter label="Dompet" options={walletOptions} active={wallet} onSelect={setWallet} palette={palette} />
          <Filter label="Kategori" options={categoryOptions} active={category} onSelect={setCategory} palette={palette} />
        </View>
        <View style={s.net}>
          <Copy palette={palette} style={{ color: palette.muted }}>Arus kas bersih · WIB</Copy>
          <Copy palette={palette} style={[type.h2, { color: data.net < 0 ? palette.expense : palette.ink }]}>
            {formatRupiah(data.net)}
          </Copy>
        </View>
        <MetricPair income={data.income} expense={data.expense} palette={palette} stack={stack} />
        <SpendingTrend key={[period, wallet, category].join('|')} bins={data.buckets} palette={palette} />
        <Copy palette={palette} style={{ color: palette.muted }}>Tingkat tabungan · {data.savingsRate === null
          ? 'Belum tersedia'
          : data.savingsRate.toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%'}</Copy>
      </View>
      <Breakdown rows={data.categories} total={data.expense} palette={palette} />
      <View style={s.section}>
        <Heading palette={palette}>Target tabungan</Heading>
        <Copy palette={palette}>{goal.name} · {formatRupiah(goal.value)} dari {formatRupiah(goal.target)}</Copy>
        <Copy palette={palette} style={{ color: palette.muted }}>Total alokasi semua periode</Copy>
        <View accessibilityRole="progressbar" accessibilityLabel={goal.name} aria-valuemin={0} aria-valuemax={100}
          aria-valuenow={goalPercent} style={[s.track, { backgroundColor: palette.divider }]}>
          <View style={[s.track, { width: `${goalPercent}%`, backgroundColor: palette.incomePlot }]} />
        </View>
      </View>
    </>
  );
}

function Filter({ label, options, active, onSelect, palette }: {
  label: string; options: readonly { value: string; label: string }[]; active: string;
  onSelect: (value: string) => void; palette: Palette;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find(({ value }) => value === active)?.label ?? label;
  return (
    <View style={s.filter}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Filter ${label.toLowerCase()}, ${current}`}
        aria-expanded={open} onPress={() => setOpen(true)}
        style={[s.filterButton, { backgroundColor: palette.panel }]}>
        <Copy palette={palette} style={type.small}>{current} ⌄</Copy>
      </Pressable>
      {open && (
        <Modal visible transparent onRequestClose={() => setOpen(false)}>
          <View style={s.overlay}>
            <View role="dialog" aria-label={label} accessibilityViewIsModal
              style={[s.dialog, { backgroundColor: palette.canvas }]}>
              <ScrollView contentContainerStyle={s.section}>
                <Heading palette={palette}>{label}</Heading>
                {options.map((option) => (
                  <Option key={option.value} active={option.value === active} palette={palette}
                    onPress={() => { onSelect(option.value); setOpen(false); }}>{option.label}</Option>
                ))}
                <PrimaryButton title="Tutup" palette={palette} onPress={() => setOpen(false)} />
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

function Option({ children, active, palette, onPress }: {
  children: ReactNode; active: boolean; palette: Palette; onPress: () => void;
}) {
  return <Pressable accessibilityRole="button" aria-pressed={active} onPress={onPress}
    style={[s.filterButton, { backgroundColor: active ? palette.panel : palette.canvas }]}>
    <Copy palette={palette}>{children}</Copy>
  </Pressable>;
}

const s = StyleSheet.create({
  root: { flex: 1 },
  frame: { flex: 1, alignSelf: 'center', width: '100%', maxWidth: 520 },
  content: { paddingTop: 14, paddingHorizontal: g.margin, paddingBottom: 24 },
  header: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
  fill: { flex: 1, minWidth: 0 },
  smallButton: { minHeight: 44, minWidth: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  homeGroup: { gap: 8 },
  walletSection: { gap: 6 },
  section: { gap: 12 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filter: { flex: 1, minWidth: 126 },
  filterButton: { minHeight: 44, borderRadius: 18, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 6 },
  net: { gap: 2, paddingVertical: 4 },
  track: { height: 7, borderRadius: 4 },
  overlay: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#181D3190' },
  dialog: { maxWidth: 460, width: '100%', alignSelf: 'center', maxHeight: '84%', padding: 20, borderRadius: 24 },
});
