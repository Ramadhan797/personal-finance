import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Glyph } from '@/components/Glyph';
import { HomeSheet, type Sheet } from '@/components/HomeSheet';
import { TransactionRow } from '@/components/TransactionRow';
import { SpendingRing } from '@/components/SpendingRing';
import { accents, colors, fonts } from '@/design/theme';
import { summarize } from '@/domain/summary';
import { copy } from '@/localization/id';
import { formatRupiah } from '@/utils/rupiah';
import { useHome } from '@/hooks/useHome';

export default function Home() {
  const { state, retry, addPreview } = useHome();
  const insets = useSafeAreaInsets();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  if (state.status !== 'ready')
    return (
      <View style={s.status}>
        <Text style={s.label}>{state.status === 'error' ? copy.failed : copy.loading}</Text>
        {state.status === 'error' && (
          <Pressable accessibilityRole="button" onPress={retry} style={s.iconButton}>
            <Text style={s.balanceLabel}>{copy.retry}</Text>
          </Pressable>
        )}
      </View>
    );
  const { entries, demo } = state;
  const summary = summarize(entries);
  const rings = summary.categories.slice(0, 3);
  if (summary.categories.length > 3)
    rings[2] = {
      id: 'remainder',
      name: copy.other,
      amount: summary.expense - rings[0].amount - rings[1].amount,
    };
  const bottom = Math.max(12, insets.bottom);
  return (
    <View style={s.page}>
      <View style={s.phone}>
        <ScrollView
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={{ flexGrow: 1, paddingBottom: bottom + 92 }}
          showsVerticalScrollIndicator={false}
        >
          <LinearGradient
            colors={['#46262F', colors.canvas, colors.canvas]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.75, y: 0.85 }}
            style={[s.hero, { paddingTop: insets.top + 16 }]}
          >
            <View style={s.header}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={copy.menu}
                onPress={() => setSheet('profile')}
                style={s.iconButton}
              >
                <Glyph name="menu" color={colors.text} />
              </Pressable>
              <Text accessibilityRole="header" style={s.welcome}>
                {copy.greeting}
              </Text>
              <View style={s.headerEnd}>{demo && <Text style={s.demo}>{copy.demo}</Text>}</View>
            </View>
            <View style={s.balanceBlock}>
              <Text style={s.balanceLabel}>{copy.balance}</Text>
              <Text adjustsFontSizeToFit numberOfLines={1} style={s.balance}>
                {formatRupiah(summary.balance)}
              </Text>
            </View>
            <View style={s.flows}>
              {(['income', 'expense'] as const).map((k) => (
                <View style={s.flow} key={k}>
                  <View style={s.flowLabel}>
                    <Glyph
                      name={k}
                      size={15}
                      color={k === 'income' ? colors.positive : colors.amber}
                    />
                    <Text style={s.label}>{copy[k]}</Text>
                  </View>
                  <Text style={s.flowValue}>{formatRupiah(summary[k])}</Text>
                </View>
              ))}
            </View>
          </LinearGradient>
          <View style={s.panel}>
            {rings.length > 0 && (
              <View style={s.rings} accessibilityLabel={copy.allocation}>
                {rings.map((r, i) => (
                  <SpendingRing
                    key={r.id}
                    name={r.name}
                    fraction={r.amount / summary.expense}
                    accent={accents[i]}
                  />
                ))}
              </View>
            )}
            <View style={s.section}>
              <Text accessibilityRole="header" style={s.sectionTitle}>
                {copy.transactions}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={copy.add}
                onPress={() => setSheet('add')}
              >
                <LinearGradient colors={[colors.amber, colors.coral]} style={s.add}>
                  <Glyph name="plus" color={colors.text} />
                </LinearGradient>
              </Pressable>
            </View>
            {entries.length === 0 && <Text style={s.empty}>{copy.empty}</Text>}
            {entries.slice(0, 10).map((entry) => {
              const index = summary.categories.findIndex((c) => c.id === entry.categoryId);
              return (
                <TransactionRow
                  entry={entry}
                  key={entry.id}
                  accent={index < 0 ? colors.positive : accents[index % accents.length]}
                  onPress={() => setSheet(entry)}
                />
              );
            })}
          </View>
        </ScrollView>
        <View style={[s.nav, { bottom }]}>
          {(['home', 'wallet', 'insight', 'profile'] as const).map((key) => (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityState={{ selected: key === 'home' }}
              onPress={() => setSheet(key === 'home' ? null : key)}
              style={s.tab}
            >
              <Glyph name={key} color={key === 'home' ? colors.gold : colors.muted} />
              <Text style={[s.navText, key === 'home' && { color: colors.gold }]}>{copy[key]}</Text>
            </Pressable>
          ))}
        </View>
        {sheet !== null && (
          <HomeSheet
            sheet={sheet}
            close={() => setSheet(null)}
            demo={demo}
            entries={entries}
            summary={summary}
            add={addPreview}
          />
        )}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  status: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.canvas,
  },
  page: { flex: 1, alignItems: 'center', backgroundColor: colors.backdrop },
  phone: { width: '100%', maxWidth: 460, flex: 1, backgroundColor: colors.panel },
  hero: { paddingHorizontal: 20, paddingBottom: 62 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconButton: { minWidth: 44, height: 44, alignItems: 'flex-start', justifyContent: 'center' },
  welcome: { fontSize: 20, fontFamily: fonts.heading, color: colors.text },
  headerEnd: { minWidth: 48, alignItems: 'flex-end' },
  demo: { fontFamily: fonts.body, color: colors.muted, fontSize: 11 },
  balanceBlock: { alignItems: 'center', marginTop: 24 },
  balanceLabel: { color: colors.gold, fontFamily: fonts.bold, fontSize: 14 },
  balance: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 39,
    letterSpacing: -1.7,
    marginTop: 2,
  },
  flows: { flexDirection: 'row', justifyContent: 'center', gap: 36, marginTop: 16 },
  flow: { gap: 2, alignItems: 'center' },
  flowLabel: { flexDirection: 'row', gap: 4, alignItems: 'center' },
  label: { color: colors.muted, fontFamily: fonts.body, fontSize: 12 },
  flowValue: { color: colors.text, fontFamily: fonts.bold, fontSize: 15 },
  panel: { gap: 8, paddingHorizontal: 20 },
  rings: { flexDirection: 'row', gap: 8, marginTop: -42, marginBottom: 6 },
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 5,
  },
  sectionTitle: { fontSize: 20, fontFamily: fonts.bold, color: colors.text },
  add: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  empty: { color: colors.muted, fontFamily: fonts.body, paddingVertical: 20 },
  nav: {
    position: 'absolute',
    left: 14,
    right: 14,
    borderRadius: 26,
    flexDirection: 'row',
    backgroundColor: colors.dock,
    borderColor: colors.line,
    borderWidth: 1,
    paddingVertical: 9,
    boxShadow: '0px 6px 16px rgba(0,0,0,0.34)',
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 44, gap: 4 },
  navText: { color: colors.muted, fontFamily: fonts.body, fontSize: 11 },
});
