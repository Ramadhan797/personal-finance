import { useMemo, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppearance } from '../design/ThemeProvider';
import { router } from 'expo-router';
import { colors, dark, glass, light, space, type } from '../design/theme';
import { useHome } from '../hooks/useHome';
import { formatRupiah as rp } from '../utils/rupiah';
import { DAY } from '../domain/analytics';
import { startOfJakartaDay } from '../utils/jakarta';
import { summarize } from '../domain/summary';
import { copy, formatDate, timeZone } from '../localization/id';
import { Glyph } from './Glyph';

export function FrostedCard({ children }: { children: ReactNode }) {
  const palette = useAppearance().scheme === 'light' ? light : dark;
  return (
    <LinearGradient
      colors={[palette.dock, palette.frost, palette.dock]}
      locations={[0, 0.68, 1]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={s.frost}
    >
      {children}
    </LinearGradient>
  );
}

export function MetricCard({ kind, amount }: { kind: 'income' | 'expense'; amount: number }) {
  const color = kind === 'income' ? colors.incomeText : colors.destructive;
  return (
    <View style={s.metric}>
      <View style={s.row}>
        <Glyph name={kind} size={17} color={color} />
        <Text style={s.label}>{copy[kind]}</Text>
      </View>
      <Text style={[type.money, { color }]}>{rp(amount)}</Text>
    </View>
  );
}

export function SectionHeader({
  title,
  action,
  onPress,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={s.header}>
      <Text accessibilityRole="header" style={[type.section, { color: colors.text }]}>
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
          <Text style={[type.secondary, { color: colors.link, fontWeight: '600' }]}>{action}</Text>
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
  const selected = days.find((day) => day.date === selectedDate) ?? days[6];
  const max = Math.max(...days.flatMap((d) => [d.income, d.expense]));
  return (
    <View style={s.chart}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Buka statistik arus kas"
        onPress={() => router.navigate('/statistik')}
        style={s.header}
      >
        <Text accessibilityRole="header" style={[type.section, { color: colors.text }]}>
          Arus kas
        </Text>
        <View style={s.row}>
          <Text style={s.label}>7 hari terakhir</Text>
          <Glyph name="chevron" size={15} color={colors.muted} />
        </View>
      </Pressable>
      {max === 0 ? (
        <EmptyState title="Belum ada arus kas selama 7 hari ini." />
      ) : (
        <>
          <View
            style={s.plot}
            role="group"
            accessibilityLabel="Diagram pemasukan dan pengeluaran, 7 hari WIB"
          >
            {[4, 42, 80].map((top) => (
              <View key={top} style={[s.grid, { top }]} />
            ))}
            {days.map((day) => {
              const active = day.date === selected.date;
              return (
                <Pressable
                  key={day.date}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  aria-pressed={Platform.OS === 'web' ? active : undefined}
                  accessibilityLabel={`${formatDate(day.date)}, pemasukan ${rp(day.income)}, pengeluaran ${rp(day.expense)}`}
                  onPress={() => selectDate(day.date)}
                  style={({ pressed }) => [s.day, active && s.selectedDay, pressed && s.pressed]}
                >
                  <View style={s.pair}>
                    {(['income', 'expense'] as const).map((kind) => (
                      <View
                        key={kind}
                        style={[
                          s.bar,
                          {
                            height: day[kind] ? Math.max(2, (76 * day[kind]) / max) : 0,
                            backgroundColor:
                              kind === 'income' ? colors.chartIncome : colors.chartExpense,
                          },
                        ]}
                      />
                    ))}
                  </View>
                  <Text style={[s.dayLabel, active && s.activeLabel]}>
                    {weekday.format(day.date)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <View style={s.dayDetail} role="status" accessibilityLiveRegion="polite">
            <Text style={s.detailDate}>{formatDate(selected.date)} · WIB</Text>
            <View style={s.detailMetrics}>
              <MetricCard kind="income" amount={selected.income} />
              <MetricCard kind="expense" amount={selected.expense} />
            </View>
          </View>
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
  metric: { flexGrow: 1, flexBasis: 121, gap: 5 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    minHeight: 44,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  label: { ...type.secondary, color: colors.muted, flexShrink: 1 },
  chart: {
    backgroundColor: colors.dock,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 14,
    borderRadius: 22,
    gap: 12,
  },
  plot: { flexDirection: 'row' },
  grid: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.line,
  },
  day: { flex: 1, minWidth: 0, alignItems: 'center', gap: 4, paddingVertical: 4, borderRadius: 10 },
  selectedDay: { backgroundColor: colors.selected },
  pressed: { opacity: 0.65 },
  pair: { height: 76, flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  bar: { width: 9, borderRadius: 5 },
  dayLabel: { ...type.secondary, color: colors.muted, textAlign: 'center' },
  activeLabel: { color: colors.link, fontWeight: '600' },
  dayDetail: {
    gap: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
    paddingTop: 8,
  },
  detailDate: { ...type.secondary, fontWeight: '600', color: colors.text },
  detailMetrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  empty: { backgroundColor: colors.dock, padding: 16, gap: 4, borderRadius: 20 },
});
