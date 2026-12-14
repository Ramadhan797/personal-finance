import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ProgressMeter } from './ProgressMeter';
import { ui } from './controls';
import { EmptyState } from './HomeCards';
import { HomeRow, HomeSection } from './HomeRows';
import { colors as c, fonts } from '../design/theme';
import {
  cadences,
  currentPeriod,
  latestRule,
  performance,
  type BudgetPeriod,
} from '../domain/budgets';
import { formatRupiah } from '../utils/rupiah';
import { useHome } from '../hooks/useHome';
import type { Budget, BudgetRule } from '../types/budget';
import type { Book } from '../types/finance';
import { DAY } from '../domain/analytics';

const fmt = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});
export const periodText = (p: BudgetPeriod) =>
  fmt.format(p.start) + ' – ' + fmt.format(p.end - DAY);
export function scopeText(book: Book, r: BudgetRule) {
  return [
    book.categories.find((c) => c.id === r.category_id)?.name ?? 'Semua kategori',
    book.wallets.find((w) => w.id === r.wallet_id)?.name ?? 'Semua dompet',
  ].join(' · ');
}
export function BudgetCard({
  budget,
  period,
  link = false,
  embedded = false,
}: {
  budget: Budget;
  period: BudgetPeriod | null;
  link?: boolean;
  embedded?: boolean;
}) {
  const { book, today } = useHome();
  const rule = period?.rule ?? latestRule(book, budget.id);
  const metric = period ? performance(book, period, today) : null;
  const cat = book.categories.find((c) => c.id === rule.category_id);
  const tone = metric?.over
    ? c.destructive
    : metric?.reached.length
      ? c.gold
      : (cat?.color ?? c.teal);
  const inner = (
    <>
      <View style={ui.row}>
        <Text style={s.eyebrow}>{cadences[rule.cadence].toLocaleUpperCase('id')}</Text>
        <Text style={[s.tag, { color: metric?.over ? c.destructive : c.muted }]}>
          {budget.archived
            ? 'Diarsipkan'
            : (metric?.status ?? (rule.start > today ? 'Terjadwal' : 'Berakhir'))}
        </Text>
      </View>
      <Text style={[s.title, embedded && s.embeddedTitle]}>{budget.name}</Text>
      <Text style={ui.muted}>{scopeText(book, rule)}</Text>
      {metric && period ? (
        <>
          <View style={s.values}>
            <Text style={[s.amount, embedded && s.embeddedAmount]}>
              {formatRupiah(metric.used)}
            </Text>
            <Text style={ui.muted}>dari {formatRupiah(metric.amount)}</Text>
          </View>
          <ProgressMeter
            label={'Penggunaan anggaran ' + budget.name}
            percent={metric.percent}
            color={tone}
          />
          <View style={ui.row}>
            <Text style={[s.remaining, metric.over > 0 && { color: c.destructive }]}>
              {metric.over
                ? 'Melebihi ' + formatRupiah(metric.over)
                : 'Sisa ' + formatRupiah(metric.remaining)}
            </Text>
            <Text style={ui.label}>{metric.percent.toLocaleString('id-ID')}%</Text>
          </View>
          <Text style={ui.muted}>{periodText(period)}</Text>
        </>
      ) : (
        <Text style={ui.text}>Batas {formatRupiah(rule.amount)}</Text>
      )}
    </>
  );
  return link ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={'Detail ' + budget.name}
      accessibilityHint={
        metric ? formatRupiah(metric.used) + ' dari ' + formatRupiah(metric.amount) : undefined
      }
      onPress={() => router.push({ pathname: '/anggaran-detail', params: { id: budget.id } })}
      style={({ pressed }) => [embedded ? s.embedded : s.card, { opacity: pressed ? 0.8 : 1 }]}
    >
      {inner}
    </Pressable>
  ) : (
    <View style={s.card}>{inner}</View>
  );
}
export function BudgetSummary({ compact = false }: { compact?: boolean }) {
  const { book, today } = useHome();
  const active = book.budgets
    .filter((b) => !b.archived)
    .flatMap((b) => {
      const period = currentPeriod(book, b.id, today);
      return period ? [{ budget: b, period }] : [];
    });
  const overall = active
    .filter(({ period: p }) => !p.rule.category_id && !p.rule.wallet_id)
    .sort((a, b) => a.period.end - b.period.end || a.budget.id.localeCompare(b.budget.id))[0];
  const warning = active
    .map(({ budget, period }) => ({ budget, m: performance(book, period, today) }))
    .filter(({ m }) => m.reached.length)
    .sort((a, b) => b.m.percent - a.m.percent)[0];
  const empty = active.length
    ? active.length + ' anggaran aktif · Belum ada batas keseluruhan.'
    : 'Belum ada anggaran aktif.';
  const notice = warning && (
    <Text style={s.notice}>
      {warning.budget.name}
      {warning.m.over
        ? ' melebihi anggaran sebesar ' + formatRupiah(warning.m.over)
        : ' sudah mencapai ambang ' + warning.m.reached.at(-1) + '%'}
      .
    </Text>
  );
  if (compact) {
    return (
      <HomeSection title="Anggaran saya">
        {overall ? <BudgetCard {...overall} link embedded /> : <EmptyState title={empty} />}
        {notice}
        <HomeRow icon="insight" title="Lihat anggaran" onPress={() => router.push('/anggaran')} />
      </HomeSection>
    );
  }
  return (
    <View style={{ gap: 9 }}>
      <Text style={ui.title}>Batas keseluruhan</Text>
      {overall ? <BudgetCard {...overall} /> : <Text style={ui.muted}>{empty}</Text>}
      {notice}
    </View>
  );
}
const s = StyleSheet.create({
  card: {
    backgroundColor: c.dock,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 20,
    padding: 17,
    gap: 7,
  },
  embedded: { paddingVertical: 6, gap: 4 },
  embeddedTitle: { fontSize: 16 },
  embeddedAmount: { fontSize: 18, fontVariant: ['tabular-nums'] },
  eyebrow: { ...fonts.bold, fontSize: 11, color: c.gold, letterSpacing: 1.2 },
  tag: { ...fonts.body, fontSize: 12 },
  title: { ...fonts.heading, fontSize: 23, color: c.text },
  amount: { ...fonts.bold, color: c.text, fontSize: 24 },
  values: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 5, marginTop: 5 },
  remaining: { flexShrink: 1, color: c.text, ...fonts.bold, fontSize: 14 },
  notice: { color: c.gold, ...fonts.body, fontSize: 14, lineHeight: 20 },
});
