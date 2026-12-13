import { useMemo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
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
      colors={[palette.dock, palette.frost]}
      start={{ x: 0, y: 1 }}
      end={{ x: 1, y: 0 }}
      style={s.frost}
    >
      <View pointerEvents="none" aria-hidden style={s.art}>
        <Svg width={184} height={110}>
          {Array.from({ length: 17 }, (_, i) => (
            <Path
              key={i}
              d={`M-12 ${-36 + i * 2} C100 ${-40 + i * 3} 76 ${98 + i} 200 ${25 + i * 4}`}
              stroke={colors.accent}
              opacity={0.25}
              fill="none"
            />
          ))}
        </Svg>
      </View>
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
  const days = useMemo(() => {
    const start = today - 6 * DAY;
    const buckets = Array.from({ length: 7 }, () => [] as typeof summary.entries);
    for (const entry of summary.entries) {
      const index = (startOfJakartaDay(entry.occurredAt) - start) / DAY;
      if (index >= 0 && index < 7) buckets[index].push(entry);
    }
    return buckets.map((rows, index) => ({ date: start + index * DAY, ...summarize(rows) }));
  }, [summary, today]);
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
        <View style={s.plot}>
          {[0, 36, 72].map((top) => (
            <View key={top} style={[s.grid, { top }]} />
          ))}
          {days.map((day) => (
            <View
              key={day.date}
              accessible
              accessibilityLabel={
                formatDate(day.date) +
                ', pemasukan ' +
                rp(day.income) +
                ', pengeluaran ' +
                rp(day.expense)
              }
              style={s.day}
            >
              <View style={s.pair}>
                {(['income', 'expense'] as const).map((kind) => (
                  <View
                    key={kind}
                    style={{
                      height: day[kind] ? Math.max(2, (72 * day[kind]) / max) : 0,
                      width: 11,
                      borderRadius: 5,
                      backgroundColor: kind === 'income' ? colors.chartIncome : colors.chartExpense,
                    }}
                  />
                ))}
              </View>
              <Text
                style={[s.label, day.date === today && { color: colors.link, fontWeight: '600' }]}
              >
                {weekday.format(day.date)}
              </Text>
            </View>
          ))}
        </View>
      )}
      <View style={s.legend}>
        {(['income', 'expense'] as const).map((kind) => (
          <View key={kind} style={s.row}>
            <View
              style={[
                s.dot,
                { backgroundColor: kind === 'income' ? colors.chartIncome : colors.chartExpense },
              ]}
            />
            <Text style={s.label}>{copy[kind]}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  frost: {
    overflow: 'hidden',
    padding: space.lg,
    borderRadius: glass.radius.card,
    backgroundColor: colors.frost,
    borderWidth: 1,
    borderColor: colors.dock,
    gap: 4,
  },
  art: { position: 'absolute', top: 0, right: 0 },
  metric: { flexGrow: 1, flexBasis: 125, gap: 4 },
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
  grid: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: colors.separator },
  day: { flex: 1, alignItems: 'center', gap: 6 },
  pair: { height: 72, flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  legend: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 16 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  empty: { backgroundColor: colors.dock, padding: 16, gap: 4, borderRadius: 20 },
});
