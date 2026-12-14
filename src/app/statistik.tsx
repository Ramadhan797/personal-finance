import { useState, useMemo, useRef } from 'react';
import { Text, View, Pressable, StyleSheet, Platform, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { PrimaryNavigation } from '../components/PrimaryNavigation';
import { Page, ui, Button, Field, Pick } from '../components/controls';
import { colors, glass, type } from '../design/theme';
import { formatRupiah as rp } from '../utils/rupiah';
import {
  analyze,
  periodRange,
  periods,
  dateKey,
  trendPage,
  type Interval,
  type Period,
} from '../domain/analytics';
import { movementLabels } from '../domain/catalog';

import { FrostedCard } from '../components/HomeCards';
import { HomeIcon } from '../components/HomeIcon';
import { categorySymbol } from '../components/TransactionRow';
import type { ComponentRef, ReactNode } from 'react';

const percent = (value: number) =>
  value.toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%';
const shortDate = (ts: number) =>
  new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Jakarta',
  }).format(ts);
function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.metric}>
      <Text style={ui.label}>{label}</Text>
      <Text style={s.number}>{value}</Text>
    </View>
  );
}
function SliceRow({
  label,
  amount,
  share,
  color,
  onPress,
  icon,
}: {
  label: string;
  amount: number;
  share: number;
  color: import('react-native').ColorValue;
  onPress: () => void;
  icon: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [s.slice, { opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={[s.icon, { backgroundColor: colors.selected }]} aria-hidden>
        {icon}
      </View>
      <View style={s.sliceName}>
        <View style={s.row}>
          <Text style={[ui.text, s.flexText]}>{label}</Text>
          <Text style={ui.label}>{percent(share)}</Text>
        </View>
        <View style={s.track}>
          <View style={[s.share, { width: `${share}%`, backgroundColor: color }]} />
        </View>
      </View>
      <Text style={[ui.text, s.sliceAmount]}>{rp(amount)} ›</Text>
    </Pressable>
  );
}
export default function Stats() {
  const { summary, book, today: now } = useHome();
  const [period, setPeriod] = useState<Period>('month');
  const [from, setFrom] = useState(dateKey(now).slice(0, 7) + '-01'),
    [to, setTo] = useState(dateKey(now));
  const [wallet, setWallet] = useState(''),
    [category, setCategory] = useState(''),
    [filters, setFilters] = useState(false);
  const [unit, setUnit] = useState<Interval>('day'),
    [pages, setPages] = useState<number[]>([]);
  const chartScroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [selection, selectBin] = useState<number>();
  const range = useMemo(() => periodRange(period, now, from, to), [period, now, from, to]);
  const report = useMemo(
    () => (range ? analyze(summary.entries, range, wallet, category, unit) : null),
    [summary.entries, range, wallet, category, unit],
  );
  const all = { value: '', label: 'Semua' };
  function history(kind: string, overrides: Record<string, string> = {}) {
    if (range)
      router.push({
        pathname: '/riwayat',
        params: {
          from: dateKey(range.start),
          to: dateKey(range.end - 1),
          wallet,
          category,
          kind,
          ...overrides,
        },
      });
  }
  const bins = range && report ? trendPage(range, unit, report.trend, pages[pages.length - 1]) : [];
  const max = Math.max(1, ...bins.map((b) => b.amount));
  const selected = bins.find((bin) => bin.start === selection);
  const binLabel = (bin: (typeof bins)[number]) =>
    dateKey(bin.start) === dateKey(bin.end - 1)
      ? shortDate(bin.start)
      : shortDate(bin.start) + ' – ' + shortDate(bin.end - 1);
  const scope = [
    book.wallets.find((w) => w.id === wallet)?.name,
    book.categories.find((c) => c.id === category)?.name,
  ].filter(Boolean);
  return (
    <Page
      title="Statistik"
      canvas={colors.canvas}
      footer={<PrimaryNavigation selected="insight" />}
    >
      <View style={s.periodCard}>
        <View style={s.periodRow}>
          <View style={{ flex: 1 }}>
            <Pick
              label="Periode"
              value={period}
              options={Object.entries(periods).map(([value, label]) => ({ value, label }))}
              onChange={(v) => {
                setPeriod(v as Period);
                setPages([]);
              }}
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: filters }}
            onPress={() => setFilters(!filters)}
            style={({ pressed }) => [
              s.filter,
              { backgroundColor: colors.selected },
              pressed && s.pressed,
            ]}
          >
            <Text style={[ui.label, { color: colors.link }]}>
              {filters ? 'Tutup filter' : wallet || category ? 'Filter aktif' : 'Filter'}
            </Text>
          </Pressable>
        </View>
        {!!scope.length && <Text style={ui.muted}>{scope.join(' · ')}</Text>}
      </View>
      {period === 'custom' && (
        <View style={s.section}>
          <Field
            label="Dari tanggal (WIB)"
            value={from}
            onChange={(v) => {
              setFrom(v);
              setPages([]);
            }}
          />
          <Field
            label="Sampai tanggal (WIB)"
            value={to}
            onChange={(v) => {
              setTo(v);
              setPages([]);
            }}
          />
        </View>
      )}
      {filters && (
        <View style={s.section}>
          <Pick
            label="Dompet"
            value={wallet}
            options={[all, ...book.wallets.map((w) => ({ value: w.id, label: w.name }))]}
            onChange={setWallet}
          />
          <Pick
            label="Kategori"
            value={category}
            options={[
              all,
              ...book.categories.map((c) => ({
                value: c.id,
                label: c.name + ' · ' + movementLabels[c.kind] + (c.archived ? ' · Arsip' : ''),
              })),
            ]}
            onChange={setCategory}
          />
        </View>
      )}
      {!report || !range ? (
        <Text style={ui.error}>Periksa rentang tanggal. Gunakan format YYYY-MM-DD.</Text>
      ) : (
        <>
          <FrostedCard home>
            <Text style={ui.label}>Arus kas bersih</Text>
            <Text
              style={[
                s.heroValue,
                rp(report.net).length > 16 && s.heroLong,
                { color: colors.text },
              ]}
            >
              {rp(report.net)}
            </Text>
            <Text style={ui.muted}>
              {shortDate(range.start)} – {shortDate(range.end - 1)}{' '}
              {dateKey(range.end - 1).slice(0, 4)} · WIB
            </Text>
            <View style={s.divider} />
            <View style={s.row}>
              {(['income', 'expense'] as const).map((k) => (
                <Pressable
                  key={k}
                  accessibilityRole="button"
                  onPress={() => history(k)}
                  style={({ pressed }) => [s.cashFlow, pressed && s.pressed]}
                >
                  <Text
                    style={[ui.label, { color: k === 'income' ? colors.incomeText : colors.muted }]}
                  >
                    {movementLabels[k]}　›
                  </Text>
                  <Text style={s.cashNumber}>{rp(report[k])}</Text>
                </Pressable>
              ))}
            </View>
          </FrostedCard>
          <View style={s.row}>
            <Metric label="Rata-rata per hari" value={rp(report.daily)} />
            <Metric
              label="Rasio tabungan"
              value={report.savingsRate === null ? '—' : percent(report.savingsRate)}
            />
          </View>
          <View style={s.section}>
            <Text accessibilityRole="header" style={ui.title}>
              Tren pengeluaran
            </Text>
            <View style={[s.segments, { backgroundColor: colors.line }]}>
              {(['day', 'week', 'month'] as const).map((v, i) => (
                <Pressable
                  key={v}
                  accessibilityRole="button"
                  accessibilityState={{ selected: unit === v }}
                  style={({ pressed }) => [
                    s.segment,
                    unit === v && { backgroundColor: colors.glass },
                    pressed && s.pressed,
                  ]}
                  onPress={() => {
                    setUnit(v);
                    setPages([]);
                    selectBin(undefined);
                  }}
                >
                  <Text
                    style={[s.segmentLabel, { color: unit === v ? colors.link : colors.muted }]}
                  >
                    {['Harian', 'Mingguan', 'Bulanan'][i]}
                  </Text>
                </Pressable>
              ))}
            </View>
            <View style={s.trendSummary} accessibilityLiveRegion="polite" aria-live="polite">
              <Text style={ui.muted}>
                {selected ? binLabel(selected) + ' · WIB' : 'Puncak pada tampilan ini'}
              </Text>
              <Text style={s.number}>
                {rp(selected?.amount ?? Math.max(0, ...bins.map((b) => b.amount)))}
              </Text>
            </View>
            {report.expense === 0 && (
              <Text style={ui.muted}>Belum ada tren pengeluaran untuk periode ini.</Text>
            )}
            <ScrollView
              key={unit + ':' + bins[0]?.start + ':' + bins.at(-1)?.end}
              ref={chartScroll}
              onContentSizeChange={() => chartScroll.current?.scrollToEnd({ animated: false })}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.bars}
            >
              {bins.map((bin) => (
                <Pressable
                  key={bin.start}
                  accessibilityRole="button"
                  accessibilityLabel={binLabel(bin) + ', ' + rp(bin.amount)}
                  accessibilityState={{ selected: selected === bin }}
                  onPress={() => selectBin(bin.start)}
                  style={({ pressed }) => [
                    s.bucket,
                    pressed && s.pressed,
                    selected === bin && { backgroundColor: colors.selected },
                  ]}
                >
                  <View style={[s.plot, { borderColor: colors.line }]}>
                    <View
                      style={[
                        s.bar,
                        {
                          height: Math.max(2, 66 * (bin.amount / max)),
                          backgroundColor:
                            selected === bin
                              ? colors.link
                              : bin.amount
                                ? colors.chartIncome
                                : colors.chartExpense,
                        },
                      ]}
                    />
                  </View>
                  <Text style={s.tick}>{shortDate(bin.start)}</Text>
                </Pressable>
              ))}
            </ScrollView>
            {selected && (
              <Pressable
                accessibilityRole="button"
                style={s.link}
                onPress={() =>
                  history('expense', {
                    from: dateKey(selected.start),
                    to: dateKey(selected.end - 1),
                  })
                }
              >
                <Text style={{ color: colors.link }}>Lihat transaksi periode ini ›</Text>
              </Pressable>
            )}
            <View style={ui.wrap}>
              {bins[0]?.start > range.start && (
                <Button label="Sebelumnya" onPress={() => setPages([...pages, bins[0].start])} />
              )}
              {pages.length > 0 && (
                <Button label="Berikutnya" onPress={() => setPages(pages.slice(0, -1))} />
              )}
            </View>
          </View>
          <View style={s.section}>
            <Text accessibilityRole="header" style={ui.title}>
              Komposisi pengeluaran
            </Text>
            {report.expense > 0 ? (
              <>
                <Text style={ui.muted}>{report.categories.length} kategori</Text>
                {report.categories.map((c) => (
                  <SliceRow
                    key={c.id}
                    label={c.name}
                    amount={c.amount}
                    share={(c.amount / report.expense) * 100}
                    color={colors.chartIncome}
                    icon={
                      <HomeIcon
                        name={
                          categorySymbol(book.categories.find((item) => item.id === c.id)) ??
                          'expense'
                        }
                        color={colors.link}
                        size={16}
                      />
                    }
                    onPress={() => history('expense', { category: c.id })}
                  />
                ))}
              </>
            ) : (
              <Text style={ui.muted}>Belum ada pengeluaran pada periode ini.</Text>
            )}
          </View>
          <View style={s.section}>
            <Text accessibilityRole="header" style={ui.title}>
              Pengeluaran per dompet
            </Text>
            {report.wallets.map((w) => (
              <SliceRow
                key={w.id}
                label={w.name}
                amount={w.amount}
                share={(w.amount / report.expense) * 100}
                color={colors.chartIncome}
                icon={<HomeIcon name="wallet" color={colors.link} size={16} />}
                onPress={() => history('expense', { wallet: w.id })}
              />
            ))}
            {!report.wallets.length && <Text style={ui.muted}>Belum ada pengeluaran.</Text>}
          </View>
          <View style={s.section}>
            <Text accessibilityRole="header" style={ui.title}>
              Pemasukan dan pengeluaran
            </Text>
            <Text style={ui.muted}>{report.count} transaksi</Text>
            {(['income', 'expense'] as const).map((k) => (
              <Pressable
                key={k}
                accessibilityRole="button"
                onPress={() => history(k)}
                style={{ gap: 6, minHeight: 44 }}
              >
                <View style={s.compareRow}>
                  <Text style={[ui.text, s.flexText]}>
                    {movementLabels[k]} ({k === 'income' ? report.incomes : report.expenses})
                  </Text>
                  <Text style={[ui.text, s.sliceAmount]}>{rp(report[k])}</Text>
                </View>
                <View style={s.track}>
                  <View
                    style={{
                      height: 7,
                      borderRadius: 4,
                      width: `${(100 * report[k]) / Math.max(report.income, report.expense, 1)}%`,
                      backgroundColor: k === 'income' ? colors.positive : colors.amber,
                    }}
                  />
                </View>
              </Pressable>
            ))}
          </View>
          <View style={s.section}>
            <Text accessibilityRole="header" style={ui.title}>
              Perbandingan antarbulan
            </Text>
            <Text style={ui.muted}>
              {shortDate(report.comparison.currentStart)} – {shortDate(range.end - 1)} dibanding{' '}
              {shortDate(report.comparison.previousStart)} –{' '}
              {shortDate(report.comparison.previousEnd - 1)}
            </Text>
            {(['income', 'expense'] as const).map((k) => (
              <View key={k} style={s.comparison}>
                <Text style={ui.label}>{movementLabels[k]}</Text>
                <Text style={s.cashNumber}>
                  {rp(report.comparison.previous[k])} → {rp(report.comparison.current[k])}
                </Text>
                <Text style={ui.muted}>
                  Selisih {rp(report.comparison.current[k] - report.comparison.previous[k])}
                </Text>
              </View>
            ))}
          </View>
        </>
      )}
    </Page>
  );
}
const s = StyleSheet.create({
  heroValue: {
    ...type.money,
    fontSize: 35,
    letterSpacing: -0.8,
    ...Platform.select({ web: { overflowWrap: 'anywhere' } }),
  },
  heroLong: { fontSize: 23 },
  periodCard: { gap: 6 },
  filter: {
    minHeight: glass.target,
    paddingHorizontal: 13,
    borderRadius: 12,
    justifyContent: 'center',
  },
  segments: { flexDirection: 'row', flexWrap: 'wrap', padding: 3, borderRadius: 14 },
  segment: {
    flexGrow: 1,
    minHeight: glass.target,
    paddingHorizontal: 9,
    justifyContent: 'center',
    borderRadius: 11,
  },
  segmentLabel: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  periodRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  cashFlow: {
    paddingVertical: 5,
    flex: 1,
    minWidth: 0,
    minHeight: glass.target,
    gap: 4,
  },
  cashNumber: {
    ...type.money,
    color: colors.text,
    fontSize: 15,
    ...Platform.select({ web: { overflowWrap: 'anywhere' } }),
  },
  pressed: { opacity: 0.75 },
  comparison: {
    gap: 3,
    paddingVertical: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  compareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  flexText: { flexShrink: 1 },
  sliceName: { flex: 1, minWidth: 0, gap: 6 },
  sliceAmount: {
    flexShrink: 1,
    maxWidth: '49%',
    textAlign: 'right',
    ...type.money,
    fontSize: 14,
    ...Platform.select({ web: { overflowWrap: 'anywhere' } }),
  },
  share: { height: '100%', borderRadius: 4 },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  number: { ...type.money, color: colors.text, fontSize: 18 },
  metric: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 4,
    gap: 4,
  },
  section: {
    gap: 9,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  icon: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  trendSummary: { gap: 2, paddingTop: 3 },
  bars: { flexGrow: 1, gap: 3 },
  bucket: { minWidth: 44, maxWidth: 70, flexGrow: 1, padding: 4, borderRadius: 9, gap: 4 },
  plot: {
    height: 70,
    justifyContent: 'flex-end',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  bar: { width: '56%', borderRadius: 5 },
  tick: { textAlign: 'center', fontSize: 10, color: colors.muted },
  link: { minHeight: glass.target, justifyContent: 'center' },
  slice: {
    minHeight: glass.target,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    borderTopWidth: 1,
    borderColor: colors.line,
  },
  track: { backgroundColor: colors.line, height: 4, borderRadius: 4 },
});
