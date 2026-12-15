import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { BudgetSummary } from '@/components/BudgetCard';
import { HomeRow, HomeSection } from '@/components/HomeRows';
import { PlanningSummary } from '@/components/PlanningSummary';
import { UpcomingSummary } from '@/components/UpcomingSummary';
import { funds } from '@/domain/savings';
import { movementLabels, nameKey, walletTypes } from '@/domain/catalog';
import { useAppearance } from '@/design/ThemeProvider';
import { Metric, QuickActions, toneFor, type Action } from '@/design/soft-playful/cards';
import { CashChart } from '@/design/soft-playful/chart';
import { SectionHeading, SoftDock, type DockItem } from '@/design/soft-playful/components';
import { Icon, type IconName } from '@/design/soft-playful/icons';
import { useSoftInsets } from '@/design/soft-playful/insets';
import { sharedNotices } from '@/design/soft-playful/notices';
import { Shape } from '@/design/soft-playful/OrganicShape';
import { useLatoFonts, wrap } from '@/design/soft-playful/runtime';
import { heroContour, minimumTarget, radius, softPalettes, space, type, type SoftPalette } from '@/design/soft-playful/theme';
import { homeMonths } from '@/hooks/homeMonths';
import { useHome } from '@/hooks/useHome';
import { copy, formatDate, timeZone } from '@/localization/id';
import type { Entry } from '@/types/finance';
import { formatRupiah } from '@/utils/rupiah';

const actions = {
  Pemasukan: '/transaksi?kind=income',
  Pengeluaran: '/transaksi?kind=expense',
  Transfer: '/transaksi?kind=transfer',
  Jadwal: '/jadwal',
} as const satisfies Record<Action, string>;
const destinations = { Beranda: '/', Dompet: '/dompet', Statistik: '/statistik', Profil: '/profil' } as const satisfies Record<DockItem, string>;

const links = [
  { icon: 'assistant', title: 'Asisten lokal', href: '/asisten' },
  { icon: 'calendar', title: 'Kalender keuangan', href: '/kalender' },
  { icon: 'wallet', title: 'Anggaran', href: '/anggaran' },
  { icon: 'spark', title: 'Target tabungan', href: '/target' },
  { icon: 'transfer', title: 'Utang & piutang', href: '/kewajiban' },
  { icon: 'transfer', title: 'Transaksi berulang', href: '/jadwal' },
] as const;

const categoryIcons = new Map<string, IconName>([
  ['makanan', 'utensils'], ['minuman', 'coffee'], ['nongkrong', 'coffee'],
  ['transportasi', 'car-front'], ['bensin', 'car-front'], ['parkir', 'car-front'],
  ['belanja', 'shopping-bag'], ['kebutuhan harian', 'shopping-bag'], ['kesehatan', 'heart-pulse'],
  ['pendidikan', 'book-open'], ['tagihan', 'receipt-text'], ['langganan', 'receipt-text'],
  ['gaji', 'briefcase-business'], ['freelance', 'briefcase-business'], ['bisnis', 'briefcase-business'],
]);

const shortTime = new Intl.DateTimeFormat('id-ID', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const mask = 'Rp ••••••';

export default function Home() {
  const { book, summary, today, demo } = useHome();
  const { scheme } = useAppearance();
  const [loaded, error] = useLatoFonts();
  const [hidden, setHidden] = useState(false);
  const [licenses, setLicenses] = useState(false);
  const [width, setWidth] = useState(0);
  const { fontScale } = useWindowDimensions();
  const { top, right, bottom, left } = useSoftInsets();
  const palette = softPalettes[scheme];
  const { entries } = summary;
  const months = useMemo(() => homeMonths(entries, today), [entries, today]);
  const current = months[months.length - 1];
  const available = funds(book, summary.balance).free;
  const balance = hidden ? mask : formatRupiah(summary.balance);
  const large = fontScale > 1.25;
  const narrow = width > 0 && width < 360;
  const stackMetrics = large || (!hidden && Math.max(
    formatRupiah(current.income).length, formatRupiah(current.expense).length,
  ) > (narrow ? 12 : 16));

  return (
    <View style={[s.root, { backgroundColor: palette.canvas, paddingTop: top, paddingLeft: left, paddingRight: right }]}>
      <View style={s.frame} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {!loaded && !error ? <Text style={[s.content, { color: palette.ink }]}>Memuat Beranda…</Text> : (
          <>
            <ScrollView testID="home-scroll" style={s.root} contentContainerStyle={s.content}
              contentInsetAdjustmentBehavior="never" automaticallyAdjustContentInsets={false}
              automaticallyAdjustsScrollIndicatorInsets={false} showsVerticalScrollIndicator={false}>
              <View style={s.header}>
                <View style={s.greeting}>
                  <Text accessibilityRole="header" style={[type.section, { color: palette.ink }]}>Beranda</Text>
                  <Text style={[type.caption, { color: palette.muted }]}>
                    {demo ? copy.demo : 'Selamat datang di Financuy'}
                  </Text>
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel="Buka kalender keuangan"
                  onPress={() => router.push('/kalender')}
                  style={({ pressed }) => [s.iconButton, { backgroundColor: palette.lavender }, pressed && s.pressed]}>
                  <Icon name="calendar-days" color={palette.accentOnTint} size={21} />
                </Pressable>
              </View>
              <View testID="home-hero" style={s.hero}>
                <Shape path={heroContour} stops={palette.hero} width={350} height={170} gradientEnd="90%" />
                <View style={s.heroCopy}>
                  <View style={s.balanceLabel}>
                    <Text style={[type.action, wrap, { color: palette.white }]}>Total saldo dompet</Text>
                    <Pressable accessibilityRole="button"
                      accessibilityLabel={hidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
                      onPress={() => setHidden((before) => !before)}
                      style={({ pressed }) => [s.iconButton, pressed && s.pressed]}>
                      <Icon name={hidden ? 'eye-off' : 'eye'} color={palette.white} size={18} />
                    </Pressable>
                  </View>
                  <Text testID="home-balance" aria-live="polite" accessibilityLiveRegion="polite"
                    accessibilityLabel={hidden ? 'Saldo disembunyikan' : undefined}
                    style={[type.hero, wrap, !large && balance.length > 16 && s.compactBalance, { color: palette.white }]}>
                    {balance}
                  </Text>
                  <Text testID="home-available" style={[type.caption, wrap, { color: palette.white }]}>
                    Dana bebas alokasi · {hidden ? mask : formatRupiah(available)}
                  </Text>
                  <Text style={[type.caption, { color: palette.white }]}>{current.period} · WIB</Text>
                </View>
                <View style={[s.metrics, stackMetrics && s.stack]}>
                  <Metric label="Pemasukan" tone="income" icon="arrow-down-left" palette={palette}
                    amount={current.income} masked={hidden} />
                  <Metric label="Pengeluaran" tone="expense" icon="arrow-up-right" palette={palette}
                    amount={current.expense} masked={hidden} />
                </View>
              </View>
              <SectionHeading title="Aksi cepat" action="Asisten" actionLabel="Asisten lokal" palette={palette}
                onPress={() => router.push('/asisten')} />
              <QuickActions columns={large || narrow ? 2 : 4} palette={palette} transferLabel="Transfer antar-dompet"
                onSelect={(action) => router.push(actions[action])} />
              <SectionHeading title="Arus kas bulanan" action="Detail" actionLabel="Buka statistik arus kas"
                palette={palette} onPress={() => router.push('/statistik')} />
              {hidden || !months.some(({ count }) => count > 0) ? (
                <Text style={[type.body, s.empty, { backgroundColor: palette.panel, color: palette.muted }]}>
                  {hidden ? 'Nominal arus kas disembunyikan.' : 'Belum ada arus kas pada enam bulan ini.'}
                </Text>
              ) : (
                <CashChart months={months} palette={palette} exact stacked={large || Math.abs(current.income - current.expense) >= 10_000_000_000} />
              )}
              <SectionHeading title="Aktivitas terbaru" action="Lihat riwayat" actionLabel="Lihat riwayat"
                palette={palette} style={s.activityHeading} onPress={() => router.push('/riwayat')} />
              <View testID="home-activity" style={s.rows}>
                {entries.length === 0 && <Text style={[type.body, s.empty, {
                  color: palette.muted, backgroundColor: palette.panel,
                }]}>{copy.empty}</Text>}
                {entries.slice(0, 5).map((entry) => {
                  const category = book.categories.find(({ id }) => id === entry.categoryId);
                  const parent = book.categories.find(({ id }) => id === category?.parent_id);
                  const icon = (category && categoryIcons.get(nameKey(category.name))) ??
                    (parent && categoryIcons.get(nameKey(parent.name)));
                  return <Activity key={entry.id} entry={entry} icon={icon}
                    hidden={hidden} palette={palette} stack={large} />;
                })}
              </View>
              <View style={s.more}>
                <HomeSection title="Dompet saya">
                  <HomeRow icon="wallet" title="Kelola dompet" onPress={() => router.push('/dompet')} />
                  {book.wallets.map((wallet) => (
                    <HomeRow key={wallet.id} icon="wallet" title={wallet.name}
                      caption={walletTypes[wallet.type] + (wallet.archived ? ' · Arsip' : '')}
                      value={hidden ? undefined : formatRupiah(summary.balances.get(wallet.id) ?? 0)}
                      onPress={() => router.push({ pathname: '/riwayat', params: { wallet: wallet.id } })} />
                  ))}
                </HomeSection>
                {hidden ? (
                  <HomeSection title="Perencanaan dan agenda">
                    {links.map(({ icon, title, href }) => (
                      <HomeRow key={href} icon={icon} title={title} onPress={() => router.push(href)} />
                    ))}
                  </HomeSection>
                ) : (
                  <>
                    <BudgetSummary compact />
                    <PlanningSummary />
                    <UpcomingSummary />
                  </>
                )}
                <Pressable accessibilityRole="button" onPress={() => setLicenses(true)} style={s.noticeLink}>
                  <Text style={[type.caption, { color: palette.accent }]}>Lisensi ikon dan font</Text>
                </Pressable>
              </View>
            </ScrollView>
            {width > 0 && <SoftDock palette={palette} width={width} safeBottom={bottom} scale={fontScale}
              onSelect={(label) => { if (label !== 'Beranda') router.navigate(destinations[label]); }}
              onAdd={() => router.push('/transaksi')} />}
          </>
        )}
      </View>
      {licenses && (
        <Modal transparent visible onRequestClose={() => setLicenses(false)}>
          <View style={s.modal}>
            <View role="dialog" aria-label="Lisensi ikon dan font" accessibilityViewIsModal
              style={[s.dialog, { backgroundColor: palette.canvas }]}>
              <Text accessibilityRole="header" style={[type.section, { color: palette.ink }]}>Lisensi ikon dan font</Text>
              <ScrollView contentContainerStyle={s.more}>
                {Object.entries(sharedNotices).map(([name, notice]) => (
                  <Text key={name} selectable style={[type.caption, { color: palette.ink }]}>{notice}</Text>
                ))}
              </ScrollView>
              <Pressable accessibilityRole="button" onPress={() => setLicenses(false)} style={s.noticeLink}>
                <Text style={[type.action, { color: palette.accent }]}>Tutup</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

function Activity({ entry, palette, icon, hidden, stack }: {
  entry: Entry; palette: SoftPalette; icon?: IconName; hidden: boolean; stack: boolean;
}) {
  const transfer = entry.kind === 'transfer';
  const positive = entry.kind === 'income' || entry.kind === 'increase';
  const tone = toneFor(palette, transfer ? 'transfer' : positive ? 'income' : 'expense');
  const amount = hidden ? mask : formatRupiah(entry.amount);
  const label = [entry.title, movementLabels[entry.kind], hidden ? 'Nominal disembunyikan' : amount,
    formatDate(entry.occurredAt)].join(', ');
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label}
      onPress={() => router.push({ pathname: '/detail', params: { id: entry.id } })}
      style={({ pressed }) => [s.activity, { backgroundColor: palette.panel }, pressed && s.pressed]}>
      <View testID="transaction-category-icon" style={[s.categoryIcon, { backgroundColor: tone.fill }]} aria-hidden>
        <Icon name={icon ?? (transfer ? 'arrow-left-right' : positive ? 'arrow-down-left' : 'arrow-up-right')}
          color={tone.ink} size={20} />
      </View>
      <View style={[s.entry, (stack || amount.length > 15) && s.stack]}>
        <View style={s.greeting}>
          <Text style={[type.amount, wrap, { color: palette.ink }]}>{entry.title}</Text>
          <Text style={[type.caption, wrap, { color: palette.muted }]}>
            {formatDate(entry.occurredAt)} · {shortTime.format(entry.occurredAt)}
          </Text>
        </View>
        <Text style={[type.amount, wrap, s.amount, { color: positive || transfer ? tone.ink : palette.ink }]}>
          {hidden || transfer ? '' : positive ? '+' : '−'}{amount}
        </Text>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  frame: { flex: 1, width: '100%', maxWidth: 520, alignSelf: 'center' },
  content: { paddingHorizontal: space.edge, paddingTop: space.control, paddingBottom: space.pair },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.small, minHeight: 48, marginBottom: space.pair },
  greeting: { flex: 1, minWidth: 0 },
  iconButton: { width: minimumTarget, minHeight: minimumTarget, borderRadius: radius.segment,
    alignItems: 'center', justifyContent: 'center' },
  hero: { minHeight: 170, justifyContent: 'space-between', paddingHorizontal: space.control,
    paddingTop: space.small, paddingBottom: space.control, gap: space.small },
  heroCopy: { paddingHorizontal: space.hair, gap: 2 },
  balanceLabel: { flexDirection: 'row', alignItems: 'center', gap: space.hair },
  compactBalance: { fontSize: 24, lineHeight: 30 },
  metrics: { flexDirection: 'row', gap: 6 },
  stack: { flexDirection: 'column', alignItems: 'stretch' },
  pressed: { opacity: 0.72 },
  rows: { gap: space.hair },
  activityHeading: { marginTop: space.small },
  activity: { minHeight: 64, flexDirection: 'row', alignItems: 'center', borderRadius: radius.row, padding: 10, gap: 11 },
  categoryIcon: { width: 44, height: 44, borderRadius: radius.segment, alignItems: 'center', justifyContent: 'center' },
  entry: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.small, minWidth: 0 },
  amount: { textAlign: 'right' },
  empty: { borderRadius: radius.panel, padding: space.pair },
  noticeLink: { minHeight: minimumTarget, justifyContent: 'center', alignSelf: 'stretch' },
  modal: { flex: 1, justifyContent: 'center', padding: space.edge, backgroundColor: '#171532A0' },
  dialog: { width: '100%', maxWidth: 520, maxHeight: '85%', alignSelf: 'center', borderRadius: radius.panel, padding: space.edge },
  more: { marginTop: space.edge, gap: space.pair },
});
