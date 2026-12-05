import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ui, Button } from './controls';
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
}: {
  budget: Budget;
  period: BudgetPeriod | null;
  link?: boolean;
}) {
  const { book, today } = useHome();
  const rule = period?.rule ?? latestRule(book, budget.id);
  const metric = period ? performance(book, period, today) : null;
  const cat = book.categories.find((c) => c.id === rule.category_id);
  const tone = metric?.over ? '#FFAFAB' : metric?.reached.length ? c.gold : (cat?.color ?? c.teal);
  const inner = (
    <>
      <View style={ui.row}>
        <Text style={s.eyebrow}>{cadences[rule.cadence].toLocaleUpperCase('id')}</Text>
        <Text style={[s.tag, { color: metric?.over ? '#FFAFAB' : c.muted }]}>
          {budget.archived
            ? 'Diarsipkan'
            : (metric?.status ?? (rule.start > today ? 'Terjadwal' : 'Berakhir'))}
        </Text>
      </View>
      <Text style={s.title}>{budget.name}</Text>
      <Text style={ui.muted}>{scopeText(book, rule)}</Text>
      {metric && period ? (
        <>
          <View style={s.values}>
            <Text style={s.amount}>{formatRupiah(metric.used)}</Text>
            <Text style={ui.muted}>dari {formatRupiah(metric.amount)}</Text>
          </View>
          <View style={s.track} accessibilityLabel={'Penggunaan ' + metric.percent + '%'}>
            <View
              style={{
                height: 7,
                width: (Math.min(metric.percent, 100) + '%') as `${number}%`,
                backgroundColor: tone,
              }}
            />
          </View>
          <View style={ui.row}>
            <Text style={[s.remaining, metric.over > 0 && { color: '#FFAFAB' }]}>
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
      onPress={() => router.push({ pathname: '/anggaran-detail', params: { id: budget.id } })}
      style={({ pressed }) => [s.card, { opacity: pressed ? 0.8 : 1 }]}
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
  return (
    <View style={{ gap: 9 }}>
      <View style={ui.row}>
        <Text style={ui.title}>{compact ? 'Anggaran saya' : 'Batas keseluruhan'}</Text>
        {compact && <Button label="Lihat anggaran" onPress={() => router.push('/anggaran')} />}
      </View>
      {overall ? (
        <BudgetCard {...overall} link={compact} />
      ) : (
        <Text style={ui.muted}>
          {active.length
            ? active.length + ' anggaran aktif · Belum ada batas keseluruhan.'
            : 'Belum ada anggaran aktif.'}
        </Text>
      )}
      {warning && (
        <Text style={s.notice}>
          {warning.budget.name}
          {warning.m.over
            ? ' melebihi anggaran sebesar ' + formatRupiah(warning.m.over)
            : ' sudah mencapai ambang ' + warning.m.reached.at(-1) + '%'}
          .
        </Text>
      )}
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
  eyebrow: { fontFamily: fonts.bold, fontSize: 11, color: c.gold, letterSpacing: 1.2 },
  tag: { fontFamily: fonts.body, fontSize: 12 },
  title: { fontFamily: fonts.heading, fontSize: 23, color: c.text },
  amount: { fontFamily: fonts.bold, color: c.text, fontSize: 24 },
  values: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 5, marginTop: 5 },
  remaining: { color: c.text, fontFamily: fonts.bold, fontSize: 14 },
  track: {
    backgroundColor: c.ring,
    borderRadius: 5,
    height: 7,
    overflow: 'hidden',
    marginVertical: 3,
  },
  notice: { color: c.gold, fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
});
