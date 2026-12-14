import { useMemo, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppearance } from '../design/ThemeProvider';
import { router } from 'expo-router';
import { useHomeGlass } from '../design/homeGlass';
import { colors, dark, glass, light, space, type } from '../design/theme';
import { useHome } from '../hooks/useHome';
import { formatRupiah as rp } from '../utils/rupiah';
import { DAY } from '../domain/analytics';
import { startOfJakartaDay } from '../utils/jakarta';
import { summarize } from '../domain/summary';
import { copy, formatDate, timeZone } from '../localization/id';
import { Glyph } from './Glyph';

export function FrostedCard({ children, home = false }: { children: ReactNode; home?: boolean }) {
  const palette = useAppearance().scheme === 'light' ? light : dark;
  const apple = useHomeGlass();
  return (
    <LinearGradient
      colors={
        home
          ? [apple.card, apple.highlight, apple.card]
          : [palette.dock, palette.frost, palette.dock]
      }
      locations={[0, 0.68, 1]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[s.frost, home && [s.homeFrost, { borderColor: apple.line, boxShadow: apple.shadow }]]}
    >
      {children}
    </LinearGradient>
  );
}

export function MetricCard({ kind, amount }: { kind: 'income' | 'expense'; amount: number }) {
  const home = useHomeGlass();
  const color = kind === 'income' ? home.income : home.ink;
  return (
    <View style={s.metric}>
      <Text style={[s.label, { color: home.muted }]}>{copy[kind]}</Text>
      <Text style={[type.money, { color, fontSize: 14 }]}>{rp(amount)}</Text>
    </View>
  );
}

export function SectionHeader({
  title,
  action,
  onPress,
  divided = false,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
  divided?: boolean;
}) {
  const home = useHomeGlass();
  return (
    <View
      style={[
        s.header,
        divided && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: home.line },
      ]}
    >
      <Text accessibilityRole="header" style={[s.heading, { color: home.ink }]}>
        {title}
      </Text>
      {onPress && (
        <Pressable
          accessibilityRole="button"
          onPress={onPress}
          style={({ pressed }) => ({
            minHeight: 44,
            minWidth: 44,
            justifyContent: 'center',
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <Text style={[type.secondary, { color: home.blue, fontSize: 11, fontWeight: '600' }]}>
            {action}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

export function EmptyState({ title, detail }: { title: string; detail?: string }) {
  return (
    <View style={s.empty}>
      <Text style={s.label}>{title}</Text>
      {detail && <Text style={s.label}>{detail}</Text>}
    </View>
  );
}

const weekday = new Intl.DateTimeFormat('id-ID', { weekday: 'short', timeZone });
export function RoundedBarChart() {
  const { summary, today } = useHome();
  const home = useHomeGlass();
  const [selectedDate, selectDate] = useState<number>();
  const days = useMemo(() => {
    const start = today - 6 * DAY;
    const buckets = Array.from({ length: 7 }, () => [] as typeof summary.entries);
    for (const entry of summary.entries) {
      const index = (startOfJakartaDay(entry.occurredAt) - start) / DAY;
      if (index >= 0 && index < 7) buckets[index].push(entry);
    }
    return buckets.map((rows, index) => ({ date: start + index * DAY, ...summarize(rows) }));
  }, [summary, today]);
  const selected = days.find((day) => day.date === selectedDate);
  const week = days.reduce((net, day) => net + (day.income - day.expense), 0);
  const max = Math.max(...days.flatMap((d) => [d.income, d.expense]));
  return (
    <View style={[s.chart, { borderColor: home.line }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Buka statistik arus kas"
        onPress={() => router.navigate('/statistik')}
        style={s.header}
      >
        <Text accessibilityRole="header" style={[s.heading, { color: home.ink }]}>
          Arus kas
        </Text>
        <View style={s.row}>
          <Text style={[s.label, { color: home.blue }]}>7 hari terakhir</Text>
          <Glyph name="chevron" size={15} color={colors.muted} />
        </View>
      </Pressable>
      {max > 0 && (
        <View style={s.net}>
          <Text style={[type.money, { color: home.ink }]}>{rp(week)}</Text>
          <Text style={[s.label, { color: home.muted }]}>Arus kas bersih</Text>
        </View>
      )}
      {max === 0 ? (
        <EmptyState title="Belum ada arus kas selama 7 hari ini." />
      ) : (
        <>
          <View
            style={s.plot}
            role="group"
            accessibilityLabel="Diagram pemasukan dan pengeluaran, 7 hari WIB"
          >
            {[4, 36, 68].map((top) => (
              <View key={top} style={[s.grid, { top, backgroundColor: home.line }]} />
            ))}
            {days.map((day) => {
              const active = day.date === (selected?.date ?? today);
              return (
                <Pressable
                  key={day.date}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  aria-pressed={Platform.OS === 'web' ? active : undefined}
                  accessibilityLabel={`${formatDate(day.date)}, pemasukan ${rp(day.income)}, pengeluaran ${rp(day.expense)}`}
                  onPress={() => selectDate(day.date)}
                  style={({ pressed }) => [
                    s.day,
                    selected && active && { backgroundColor: home.selected },
                    pressed && s.pressed,
                  ]}
                >
                  <View style={s.pair}>
                    {(['income', 'expense'] as const).map((kind) => (
                      <View
                        key={kind}
                        style={[
                          s.bar,
                          {
                            height: day[kind] ? Math.max(2, (64 * day[kind]) / max) : 0,
                            backgroundColor:
                              kind === 'income' ? home.chartIncome : home.chartExpense,
                          },
                        ]}
                      />
                    ))}
                  </View>
                  <Text
                    style={[
                      s.dayLabel,
                      { color: home.muted },
                      selected && active && { color: home.blue, fontWeight: '600' },
                    ]}
                  >
                    {weekday.format(day.date)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {selected ? (
            <View role="status" accessibilityLiveRegion="polite" style={s.detail}>
              <Text style={[s.label, { color: home.muted }]}>
                {formatDate(selected.date)} · WIB
              </Text>
              <View style={s.row}>
                <View style={[s.legendDot, { backgroundColor: home.chartIncome }]} />
                <Text style={[s.label, { color: home.muted }]}>Masuk</Text>
                <Text
                  style={[s.label, { color: home.income }]}
                  accessibilityLabel={'Pemasukan ' + rp(selected.income)}
                >
                  {rp(selected.income)}
                </Text>
              </View>
              <View style={s.row}>
                <View style={[s.legendDot, { backgroundColor: home.chartExpense }]} />
                <Text style={[s.label, { color: home.muted }]}>Keluar</Text>
                <Text
                  style={[s.label, { color: home.ink }]}
                  accessibilityLabel={'Pengeluaran ' + rp(selected.expense)}
                >
                  {rp(selected.expense)}
                </Text>
              </View>
            </View>
          ) : (
            <View style={s.detail} accessibilityLabel="Legenda grafik">
              <Text style={[s.label, { color: home.muted }]}>7 hari · WIB</Text>
              <View style={s.legend}>
                {(['income', 'expense'] as const).map((kind) => (
                  <View key={kind} style={s.row}>
                    <View
                      style={[
                        s.legendDot,
                        {
                          backgroundColor: kind === 'income' ? home.chartIncome : home.chartExpense,
                        },
                      ]}
                    />
                    <Text style={[s.label, { color: home.muted }]}>{copy[kind]}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  frost: {
    overflow: 'hidden',
    paddingHorizontal: space.lg,
    paddingVertical: 18,
    borderRadius: glass.radius.card,
    backgroundColor: colors.frost,
    borderWidth: 1,
    borderColor: colors.separator,
    gap: 4,
  },
  homeFrost: { paddingVertical: 12, borderRadius: 19, gap: 3 },
  metric: { flexGrow: 1, flexBasis: 121, gap: 3 },
  heading: { ...type.section, fontSize: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    minHeight: 44,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  label: { ...type.secondary, fontSize: 12, color: colors.muted, flexShrink: 1 },
  chart: { borderTopWidth: StyleSheet.hairlineWidth, gap: 5, paddingBottom: 7 },
  net: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  plot: { flexDirection: 'row' },
  grid: { position: 'absolute', left: 0, right: 0, height: StyleSheet.hairlineWidth },
  day: { flex: 1, minWidth: 0, alignItems: 'center', gap: 3, paddingVertical: 4, borderRadius: 8 },
  pressed: { opacity: 0.65 },
  pair: { height: 64, flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  bar: { width: 8, borderRadius: 4 },
  dayLabel: { ...type.secondary, fontSize: 11, textAlign: 'center' },
  detail: {
    minHeight: 24,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 5,
  },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  empty: { backgroundColor: colors.dock, padding: 16, gap: 4, borderRadius: 20 },
});
