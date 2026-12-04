import { useState, useEffect } from 'react';
import { Text, View, Pressable, StyleSheet } from 'react-native';
import Svg, { Circle, G, Polyline, Line } from 'react-native-svg';
import { router } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { Page, ui, Button, Field, Pick } from '../components/controls';
import { colors, fonts } from '../design/theme';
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
import { palette, movementLabels } from '../domain/catalog';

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
}: {
  label: string;
  amount: number;
  share: number;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [s.slice, { opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={[s.row, { flex: 1 }]}>
        <View style={[s.dot, { backgroundColor: color }]} />
        <Text style={[ui.text, { flex: 1 }]}>{label}</Text>
        <Text style={ui.label}>{percent(share)}</Text>
      </View>
      <Text style={ui.text}>{rp(amount)}　›</Text>
    </Pressable>
  );
}
export default function Stats() {
  const { summary, book } = useHome();
  const [now, setNow] = useState(() => Date.now()),
    [period, setPeriod] = useState<Period>('month');
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  const [from, setFrom] = useState(dateKey(now).slice(0, 7) + '-01'),
    [to, setTo] = useState(dateKey(now));
  const [wallet, setWallet] = useState(''),
    [category, setCategory] = useState(''),
    [filters, setFilters] = useState(false);
  const [unit, setUnit] = useState<Interval>('day'),
    [pages, setPages] = useState<number[]>([]);
  const range = periodRange(period, now, from, to);
  const report = range ? analyze(summary.entries, range, wallet, category, unit) : null;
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
  const points = bins.map((b, i) => ({
    x: 12 + (276 * i) / Math.max(1, bins.length - 1),
    y: 85 - (72 * b.amount) / max,
  }));
  const keyColor = (i: number) => palette[i % palette.length];
  const offsets: number[] = [];
  let arcStart = 0;
  const circumference = 2 * Math.PI * 47;
  if (report)
    for (const category of report.categories) {
      offsets.push(arcStart);
      arcStart += (category.amount / report.expense) * circumference;
    }
  return (
    <Page title="Statistik">
      <View style={ui.row}>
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
        <Button
          label={filters ? 'Tutup filter' : wallet || category ? 'Filter aktif' : 'Filter'}
          onPress={() => setFilters(!filters)}
        />
      </View>
      {period === 'custom' && (
        <View style={ui.card}>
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
        <View style={ui.card}>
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
          <View style={[ui.card, s.hero]}>
            <Text style={ui.label}>Arus kas bersih</Text>
            <Text style={[ui.accent, s.heroValue]}>{rp(report.net)}</Text>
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
                  style={{ flex: 1, gap: 4 }}
                >
                  <Text
                    style={[ui.label, { color: k === 'income' ? colors.positive : colors.amber }]}
                  >
                    {movementLabels[k]}　›
                  </Text>
                  <Text style={s.number}>{rp(report[k])}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <View style={s.row}>
            <Metric label="Rata-rata per hari" value={rp(report.daily)} />
            <Metric
              label="Rasio tabungan"
              value={report.savingsRate === null ? '—' : percent(report.savingsRate)}
            />
          </View>
          <View style={ui.card}>
            <Text style={ui.title}>Komposisi pengeluaran</Text>
            {report.expense > 0 ? (
              <>
                <View style={s.donut}>
                  <Svg width={126} height={126} viewBox="0 0 120 120">
                    <G transform="rotate(-90 60 60)">
                      {report.categories.map((c, i) => {
                        const arc = (c.amount / report.expense) * circumference,
                          offset = offsets[i];
                        return (
                          <Circle
                            key={c.id}
                            cx={60}
                            cy={60}
                            r={47}
                            fill="none"
                            strokeWidth={10}
                            stroke={keyColor(i)}
                            strokeDasharray={[arc, circumference]}
                            strokeDashoffset={-offset}
                            onPress={() => history('expense', { category: c.id })}
                          />
                        );
                      })}
                    </G>
                  </Svg>
                  <View pointerEvents="none" style={s.center}>
                    <Text style={s.number}>{report.categories.length}</Text>
                    <Text style={ui.muted}>kategori</Text>
                  </View>
                </View>
                {report.categories.map((c, i) => (
                  <SliceRow
                    key={c.id}
                    label={c.name}
                    amount={c.amount}
                    share={(c.amount / report.expense) * 100}
                    color={keyColor(i)}
                    onPress={() => history('expense', { category: c.id })}
                  />
                ))}
              </>
            ) : (
              <Text style={ui.muted}>Belum ada pengeluaran pada periode ini.</Text>
            )}
          </View>
          <View style={ui.card}>
            <Text style={ui.title}>Pengeluaran per dompet</Text>
            {report.wallets.map((w, i) => (
              <SliceRow
                key={w.id}
                label={w.name}
                amount={w.amount}
                share={(w.amount / report.expense) * 100}
                color={keyColor(i)}
                onPress={() => history('expense', { wallet: w.id })}
              />
            ))}
            {!report.wallets.length && <Text style={ui.muted}>Belum ada pengeluaran.</Text>}
          </View>
          <View style={ui.card}>
            <Text style={ui.title}>Pemasukan dan pengeluaran</Text>
            <Text style={ui.muted}>{report.count} transaksi</Text>
            {(['income', 'expense'] as const).map((k) => (
              <Pressable
                key={k}
                accessibilityRole="button"
                onPress={() => history(k)}
                style={{ gap: 6, minHeight: 44 }}
              >
                <View style={ui.row}>
                  <Text style={ui.text}>
                    {movementLabels[k]} ({k === 'income' ? report.incomes : report.expenses})
                  </Text>
                  <Text style={ui.text}>{rp(report[k])}</Text>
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
          <View style={ui.card}>
            <Text style={ui.title}>Tren pengeluaran</Text>
            <View style={ui.wrap}>
              {(['day', 'week', 'month'] as const).map((v, i) => (
                <Button
                  key={v}
                  primary={unit === v}
                  label={['Harian', 'Mingguan', 'Bulanan'][i]}
                  onPress={() => {
                    setUnit(v);
                    setPages([]);
                  }}
                />
              ))}
            </View>
            <Svg width="100%" height={100} viewBox="0 0 300 100">
              <Line x1={8} x2={292} y1={85} y2={85} stroke={colors.line} />
              <Polyline
                points={points.map((p) => p.x + ',' + p.y).join(' ')}
                fill="none"
                stroke={colors.gold}
                strokeWidth={3}
              />
              {points.map((p, i) => (
                <Circle
                  key={i}
                  cx={p.x}
                  cy={p.y}
                  r={4}
                  fill={colors.gold}
                  onPress={() =>
                    history('expense', {
                      from: dateKey(bins[i].start),
                      to: dateKey(bins[i].end - 1),
                    })
                  }
                />
              ))}
            </Svg>
            {bins.map((b) => (
              <Pressable
                accessibilityRole="button"
                key={b.start}
                style={s.slice}
                onPress={() =>
                  history('expense', { from: dateKey(b.start), to: dateKey(b.end - 1) })
                }
              >
                <Text style={ui.muted}>
                  {shortDate(b.start)}
                  {dateKey(b.end - 1) !== dateKey(b.start) ? ' – ' + shortDate(b.end - 1) : ''}
                </Text>
                <Text style={ui.text}>{rp(b.amount)}　›</Text>
              </Pressable>
            ))}
            <View style={ui.wrap}>
              {bins[0]?.start > range.start && (
                <Button label="Sebelumnya" onPress={() => setPages([...pages, bins[0].start])} />
              )}
              {pages.length > 0 && (
                <Button label="Berikutnya" onPress={() => setPages(pages.slice(0, -1))} />
              )}
            </View>
          </View>
          <View style={ui.card}>
            <Text style={ui.title}>Perbandingan antarbulan</Text>
            <Text style={ui.muted}>
              {shortDate(report.comparison.currentStart)} – {shortDate(range.end - 1)} dibanding{' '}
              {shortDate(report.comparison.previousStart)} –{' '}
              {shortDate(report.comparison.previousEnd - 1)}
            </Text>
            {(['income', 'expense'] as const).map((k) => (
              <View key={k} style={{ gap: 4 }}>
                <Text style={ui.label}>{movementLabels[k]}</Text>
                <Text style={ui.text}>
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
  hero: { backgroundColor: colors.panel, padding: 20 },
  heroValue: { fontSize: 34 },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  number: { fontFamily: fonts.bold, color: colors.text, fontSize: 18 },
  metric: { flex: 1, padding: 14, gap: 6, backgroundColor: colors.dock, borderRadius: 18 },
  donut: { alignSelf: 'center', marginVertical: 6 },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  dot: { height: 8, width: 8, borderRadius: 4 },
  slice: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    borderTopWidth: 1,
    borderColor: colors.line,
  },
  track: { backgroundColor: colors.line, height: 7, borderRadius: 4 },
});
