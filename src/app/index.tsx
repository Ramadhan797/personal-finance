import { router } from 'expo-router';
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
import { Glyph } from '@/components/Glyph';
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
    <View style={s.page}>
      <View style={s.phone}>
        <ScrollView
          testID="home-scroll"
          style={s.scroll}
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={{ paddingLeft: insets.left, paddingRight: insets.right }}
        >
          <View style={[s.hero, { paddingTop: insets.top + 12 }]}>
            <View style={s.header}>
              <Text accessibilityRole="header" style={s.pageTitle}>
                Beranda
              </Text>
              <GlassSurface>
                <GlassButton
                  accessibilityLabel="Buka kalender keuangan"
                  onPress={() => router.push('/kalender')}
                >
                  <Glyph name="calendar" color={colors.link} />
                </GlassButton>
              </GlassSurface>
            </View>
            <FrostedCard>
              <Text style={s.balanceLabel}>
                {book.allocations.length ? 'Saldo dompet' : copy.balance}
              </Text>
              <Text
                testID="home-balance"
                style={[
                  s.balance,
                  balance.length > 14 && { fontSize: balance.length > 18 ? 21 : 27 },
                ]}
              >
                {balance}
              </Text>
              <Text style={s.period}>{demo ? copy.demo : 'Seluruh riwayat'}</Text>
              <View style={s.flows}>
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
                  <GlassSurface style={s.actionCircle} accessible={false}>
                    <Glyph name={icon} size={22} color={colors.link} />
                  </GlassSurface>
                  <Text style={s.actionLabel}>{caption}</Text>
                </GlassButton>
              ))}
            </View>
            <RoundedBarChart />
          </View>
          <View style={s.panel}>
            <View style={s.section}>
              <SectionHeader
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
  page: { flex: 1, alignItems: 'center', backgroundColor: colors.backdrop },
  phone: { width: '100%', maxWidth: 460, flex: 1, backgroundColor: colors.canvas },
  scroll: { flex: 1 },
  hero: { paddingHorizontal: 16, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pageTitle: { ...type.page, color: colors.text, flexShrink: 1 },
  balanceLabel: { ...type.secondary, color: colors.text },
  balance: { ...type.hero, color: colors.text },
  period: { ...type.secondary, color: colors.muted },
  flows: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: space.md,
    marginTop: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
  },
  actions: { flexDirection: 'row', gap: 8, justifyContent: 'space-evenly' },
  action: {
    flexShrink: 1,
    paddingVertical: space.xs,
    paddingHorizontal: space.sm,
    gap: space.sm,
  },
  actionCircle: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { ...type.secondary, fontWeight: '600', color: colors.text, textAlign: 'center' },
  panel: { padding: 16, gap: 16 },
  section: { gap: 6 },
  rows: { backgroundColor: colors.dock, borderRadius: 22, overflow: 'hidden' },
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
