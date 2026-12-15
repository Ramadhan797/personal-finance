import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Glyph } from '@/components/Glyph';
import { PrimaryNavigation } from '@/components/PrimaryNavigation';
import { UpcomingSummary } from '@/components/UpcomingSummary';
import { PlanningSummary } from '@/components/PlanningSummary';
import { BudgetSummary } from '@/components/BudgetCard';
import { TransactionRow } from '@/components/TransactionRow';
import { SpendingRing } from '@/components/SpendingRing';
import { Button, ui } from '@/components/controls';
import { accents, colors, fonts, glass } from '@/design/theme';
import { copy } from '@/localization/id';
import { formatRupiah } from '@/utils/rupiah';
import { useHome } from '@/hooks/useHome';

const actions = [
  { label: 'Tambah transaksi', caption: 'Catat', icon: 'plus', href: '/transaksi' },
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
          <LinearGradient
            colors={['#46262F', colors.canvas]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.9, y: 0.8 }}
            style={[s.hero, { paddingTop: insets.top + 10 }]}
          >
            <View style={s.header}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={copy.menu}
                onPress={() => router.push('/profil')}
                style={({ pressed }) => [s.iconButton, pressed && s.pressed]}
              >
                <Glyph name="menu" color={colors.text} size={20} />
              </Pressable>
              <Text accessibilityRole="header" style={s.welcome}>
                {copy.greeting}
              </Text>
              <Text style={s.mode}>{demo ? copy.demo : 'Mode lokal'}</Text>
            </View>
            <View style={s.balanceCard}>
              <Text style={s.balanceLabel}>
                {book.allocations.length ? 'Saldo dompet' : copy.balance}
              </Text>
              <Text testID="home-balance" style={[s.balance, balance.length > 16 && s.longBalance]}>
                {balance}
              </Text>
              <View style={s.flows}>
                {(['income', 'expense'] as const).map((kind) => (
                  <View style={s.flow} key={kind}>
                    <View style={s.flowLabel}>
                      <Glyph
                        name={kind}
                        size={16}
                        color={kind === 'income' ? colors.positive : colors.amber}
                      />
                      <Text style={s.muted}>{copy[kind]}</Text>
                    </View>
                    <Text style={s.flowValue}>{formatRupiah(summary[kind])}</Text>
                  </View>
                ))}
              </View>
            </View>
            <View style={s.actions}>
              {actions.map(({ label, caption, icon, href }, index) => (
                <Pressable
                  key={href}
                  accessibilityRole="button"
                  accessibilityLabel={label}
                  onPress={() => router.push(href)}
                  style={({ pressed }) => [
                    s.action,
                    index === 0 && s.mainAction,
                    pressed && s.pressed,
                  ]}
                >
                  <Glyph name={icon} size={18} color={index === 0 ? colors.canvas : colors.gold} />
                  <Text style={[s.actionLabel, index === 0 && s.mainActionText]}>{caption}</Text>
                </Pressable>
              ))}
            </View>
          </LinearGradient>
          <View style={s.panel}>
            <View style={s.section}>
              <Text accessibilityRole="header" style={s.sectionTitle}>
                {copy.allocation}
              </Text>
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
              <View style={s.sectionHeader}>
                <Text accessibilityRole="header" style={s.sectionTitle}>
                  {copy.transactions}
                </Text>
                <Button label="Lihat riwayat" onPress={() => router.push('/riwayat')} />
              </View>
              {entries.length === 0 && (
                <View style={s.emptyCard}>
                  <Text style={ui.text}>{copy.empty}</Text>
                  <Text style={ui.muted}>
                    Gunakan Catat untuk menambah pemasukan atau pengeluaran.
                  </Text>
                </View>
              )}
              {entries.slice(0, 5).map((entry) => {
                const color = book.categories.find((c) => c.id === entry.categoryId)?.color;
                return (
                  <TransactionRow
                    compact
                    entry={entry}
                    key={entry.id}
                    accent={color ?? colors.positive}
                    onPress={() => router.push({ pathname: '/detail', params: { id: entry.id } })}
                  />
                );
              })}
            </View>
            <View style={s.section}>
              <View style={s.sectionHeader}>
                <Text accessibilityRole="header" style={s.sectionTitle}>
                  Dompet saya
                </Text>
                <Button label="Kelola" onPress={() => router.push('/dompet')} />
              </View>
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
  hero: { paddingHorizontal: 18, paddingBottom: 16, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  iconButton: {
    width: glass.target,
    height: glass.target,
    borderRadius: 15,
    backgroundColor: colors.dock,
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcome: { flex: 1, fontSize: 20, fontFamily: fonts.heading, color: colors.text },
  mode: { fontFamily: fonts.body, color: colors.muted, fontSize: 11 },
  balanceCard: {
    padding: 15,
    borderRadius: 24,
    backgroundColor: colors.canvas,
    borderColor: colors.line,
    borderWidth: 1,
    gap: 4,
  },
  balanceLabel: { color: colors.gold, fontFamily: fonts.bold, fontSize: 13 },
  balance: { color: colors.text, fontFamily: fonts.heading, fontSize: 34, letterSpacing: -1 },
  longBalance: { fontSize: 23, letterSpacing: -0.3 },
  flows: { flexDirection: 'row', gap: 8, marginTop: 7 },
  flow: {
    flex: 1,
    minWidth: 0,
    gap: 3,
    padding: 8,
    borderRadius: 12,
    backgroundColor: colors.dock,
  },
  flowLabel: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  muted: { color: colors.muted, fontFamily: fonts.body, fontSize: 12 },
  flowValue: { color: colors.text, fontFamily: fonts.bold, fontSize: 14 },
  actions: { flexDirection: 'row', gap: 8 },
  action: {
    flex: 1,
    minWidth: glass.target,
    minHeight: glass.target,
    borderRadius: 15,
    padding: 6,
    gap: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.dock,
    borderWidth: 1,
    borderColor: colors.line,
  },
  mainAction: { backgroundColor: colors.gold, borderColor: colors.gold },
  actionLabel: { fontFamily: fonts.bold, color: colors.text, textAlign: 'center', fontSize: 12 },
  mainActionText: { color: colors.canvas },
  pressed: { opacity: 0.75 },
  panel: { paddingHorizontal: 18, paddingBottom: 18, gap: 20 },
  section: { gap: 8 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  sectionTitle: { fontSize: 17, fontFamily: fonts.heading, color: colors.text },
  rings: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    gap: 6,
    padding: 10,
    borderRadius: 18,
    backgroundColor: colors.dock,
  },
  empty: { color: colors.muted, fontFamily: fonts.body, fontSize: 13, paddingVertical: 5 },
  emptyCard: { gap: 4, padding: 14, borderRadius: 16, backgroundColor: colors.dock },
  wallet: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    minHeight: glass.target,
    gap: 8,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.dock,
  },
  walletName: { flexShrink: 1 },
  walletAmount: { flexShrink: 1, color: colors.text, fontFamily: fonts.bold },
});
