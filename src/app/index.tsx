import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassButton, GlassSurface } from '../components/Glass';
import {
  FrostedCard,
  MetricCard,
  RoundedBarChart,
  SectionHeader,
  EmptyState,
} from '../components/HomeCards';
import { HomeIcon } from '@/components/HomeIcon';
import { useHomeGlass } from '@/design/homeGlass';
import { PrimaryNavigation } from '@/components/PrimaryNavigation';
import { UpcomingSummary } from '@/components/UpcomingSummary';
import { PlanningSummary } from '@/components/PlanningSummary';
import { BudgetSummary } from '@/components/BudgetCard';
import { TransactionRow } from '@/components/TransactionRow';
import { SpendingRing } from '@/components/SpendingRing';
import { ui } from '@/components/controls';
import { accents, colors, space, type, glass } from '@/design/theme';
import { copy } from '@/localization/id';
import { formatRupiah } from '@/utils/rupiah';
import { useHome } from '@/hooks/useHome';

const actions = [
  { label: 'Catat transaksi', caption: 'Catat', icon: 'plus', href: '/transaksi' },
  {
    label: 'Transfer antar-dompet',
    caption: 'Transfer',
    icon: 'transfer',
    href: '/transaksi?kind=transfer',
  },
  { label: 'Asisten lokal', caption: 'Asisten', icon: 'assistant', href: '/asisten' },
] as const;

export default function Home() {
  const { book, summary, demo } = useHome();
  const { entries } = summary;
  const home = useHomeGlass();
  const [balanceHidden, setBalanceHidden] = useState(false);
  const insets = useSafeAreaInsets();
  const rings = summary.categories.slice(0, 3);
  if (summary.categories.length > 3)
    rings[2] = {
      id: 'remainder',
      name: copy.other,
      amount: summary.expense - rings[0].amount - rings[1].amount,
    };
  const balance = formatRupiah(summary.balance);

  return (
    <View style={[s.page, { backgroundColor: home.canvas }]}>
      <View style={[s.phone, { backgroundColor: home.canvas }]}>
        <ScrollView
          testID="home-scroll"
          style={s.scroll}
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={{ paddingLeft: insets.left, paddingRight: insets.right }}
        >
          <View style={[s.hero, { paddingTop: insets.top + 6 }]}>
            <View style={s.header}>
              <Text accessibilityRole="header" style={[s.pageTitle, { color: home.ink }]}>
                Beranda
              </Text>
              <GlassSurface material="home">
                <GlassButton
                  accessibilityLabel="Buka kalender keuangan"
                  onPress={() => router.push('/kalender')}
                >
                  <HomeIcon name="calendar" color={home.blue} />
                </GlassButton>
              </GlassSurface>
            </View>
            <FrostedCard home>
              <View style={s.balanceHeader}>
                <Text style={[s.balanceLabel, { color: home.muted }]}>
                  {book.allocations.length ? 'Saldo dompet' : copy.balance}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={balanceHidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
                  onPress={() => setBalanceHidden((hidden) => !hidden)}
                  style={({ pressed }) => [s.balanceToggle, pressed && s.pressed]}
                >
                  <HomeIcon name={balanceHidden ? 'eyeOff' : 'eye'} color={home.ink} size={16} />
                </Pressable>
              </View>
              <Text
                testID="home-balance"
                accessibilityLiveRegion="polite"
                aria-live="polite"
                accessibilityLabel={balanceHidden ? 'Saldo disembunyikan' : undefined}
                style={[
                  s.balance,
                  { color: home.ink },
                  !balanceHidden &&
                    balance.length > 14 && { fontSize: balance.length > 18 ? 24 : 30 },
                ]}
              >
                {balanceHidden ? 'Rp ••••••' : balance}
              </Text>
              <Text style={[s.period, { color: home.muted }]}>
                {demo ? copy.demo : 'Seluruh riwayat'}
              </Text>
              <View style={[s.flows, { borderColor: home.line }]}>
                <MetricCard kind="income" amount={summary.income} />
                <MetricCard kind="expense" amount={summary.expense} />
              </View>
            </FrostedCard>
            <View style={s.actions}>
              {actions.map(({ label, caption, icon, href }) => (
                <GlassButton
                  key={href}
                  accessibilityLabel={label}
                  onPress={() => router.push(href)}
                  style={s.action}
                >
                  <GlassSurface material="home" style={s.actionCircle} accessible={false}>
                    <HomeIcon name={icon} size={16} color={home.blue} />
                  </GlassSurface>
                  <Text style={[s.actionLabel, { color: home.ink }]}>{caption}</Text>
                </GlassButton>
              ))}
            </View>
            <RoundedBarChart />
          </View>
          <View style={s.panel}>
            <View style={s.section}>
              <SectionHeader
                divided
                title="Transaksi terbaru"
                action="Lihat riwayat"
                onPress={() => router.push('/riwayat')}
              />
              <View style={s.rows}>
                {entries.length === 0 && (
                  <EmptyState
                    title={copy.empty}
                    detail="Gunakan Catat untuk menambah pemasukan atau pengeluaran."
                  />
                )}
                {entries.slice(0, 5).map((entry) => {
                  const category = book.categories.find((c) => c.id === entry.categoryId);
                  return (
                    <TransactionRow
                      compact
                      homeDensity
                      entry={entry}
                      key={entry.id}
                      accent={category?.color ?? colors.positive}
                      category={category}
                      onPress={() => router.push({ pathname: '/detail', params: { id: entry.id } })}
                    />
                  );
                })}
              </View>
            </View>
            <View style={s.section}>
              <SectionHeader title={copy.allocation} />
              {rings.length > 0 ? (
                <View style={s.rings}>
                  {rings.map((ring, index) => (
                    <SpendingRing
                      key={ring.id}
                      name={ring.name}
                      fraction={ring.amount / summary.expense}
                      accent={accents[index]}
                    />
                  ))}
                </View>
              ) : (
                <Text style={s.empty}>{copy.noExpenses}</Text>
              )}
            </View>
            <View style={s.section}>
              <SectionHeader
                title="Dompet saya"
                action="Kelola"
                onPress={() => router.push('/dompet')}
              />
              {book.wallets.map((wallet) => (
                <Pressable
                  key={wallet.id}
                  accessibilityRole="button"
                  onPress={() =>
                    router.push({ pathname: '/riwayat', params: { wallet: wallet.id } })
                  }
                  style={({ pressed }) => [s.wallet, pressed && s.pressed]}
                >
                  <Text style={[ui.text, s.walletName]}>
                    {wallet.icon}　{wallet.name}
                    {wallet.archived ? ' · Arsip' : ''}
                  </Text>
                  <Text style={s.walletAmount}>
                    {formatRupiah(summary.balances.get(wallet.id) ?? 0)}
                  </Text>
                </Pressable>
              ))}
            </View>
            <View style={s.section}>
              <Text accessibilityRole="header" style={s.sectionTitle}>
                Ringkasan keuangan
              </Text>
              <BudgetSummary compact />
              <PlanningSummary />
              <UpcomingSummary />
            </View>
          </View>
        </ScrollView>
        <PrimaryNavigation selected="home" />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, alignItems: 'center' },
  phone: { width: '100%', maxWidth: 460, flex: 1 },
  scroll: { flex: 1 },
  hero: { paddingHorizontal: space.xl, gap: 6 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  pageTitle: { ...type.page, fontSize: 24, fontWeight: '600', letterSpacing: -0.7, flexShrink: 1 },
  balanceHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  balanceLabel: { ...type.secondary, fontSize: 12, fontWeight: '600', flexShrink: 1 },
  balanceToggle: {
    width: 44,
    minHeight: 44,
    marginVertical: -8,
    marginRight: -8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balance: { ...type.hero, fontSize: 35, letterSpacing: -1.4, width: '100%' },
  period: { ...type.secondary, fontSize: 11 },
  flows: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: space.sm,
    marginTop: space.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  actions: { flexDirection: 'row', gap: 8, justifyContent: 'space-evenly' },
  action: {
    flexShrink: 1,
    paddingVertical: space.xs,
    paddingHorizontal: space.sm,
    gap: space.xs,
  },
  actionCircle: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { ...type.secondary, fontSize: 11, fontWeight: '600', textAlign: 'center' },
  panel: { paddingHorizontal: space.xl, paddingBottom: space.md, gap: space.md },
  section: { gap: 6 },
  rows: { gap: 0 },
  sectionTitle: { ...type.section, color: colors.text },
  rings: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    gap: 6,
    padding: 12,
    borderRadius: 22,
    backgroundColor: colors.dock,
  },
  empty: { ...type.secondary, color: colors.muted },
  wallet: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    minHeight: glass.target,
    gap: 8,
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.dock,
  },
  walletName: { flexShrink: 1 },
  walletAmount: { ...type.money, flexShrink: 1, color: colors.text },
  pressed: { opacity: 0.7 },
});
