import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Glyph } from './Glyph';
import { colors, fonts, type } from '@/design/theme';
import { formatDate } from '@/localization/id';
import { formatRupiah } from '@/utils/rupiah';
import { movementLabels } from '@/domain/catalog';
import type { Entry } from '@/types/finance';

export function TransactionRow({
  compact = false,
  entry,
  accent,
  onPress,
}: {
  compact?: boolean;
  entry: Entry;
  accent: import('react-native').ColorValue;
  onPress(): void;
}) {
  const positive = entry.kind === 'income' || entry.kind === 'increase';
  const transfer = entry.kind === 'transfer';
  const tone = transfer ? colors.link : positive ? colors.incomeText : colors.expense;
  const date = formatDate(entry.occurredAt);
  const amount = formatRupiah(entry.amount);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[entry.title, movementLabels[entry.kind], amount, date].join(', ')}
      onPress={onPress}
      style={({ pressed }) => [s.row, compact && s.compact, pressed && { opacity: 0.8 }]}
    >
      <View style={[s.monogram, { backgroundColor: colors.panel }]}>
        {compact ? (
          <Glyph
            name={transfer ? 'transfer' : positive ? 'income' : 'expense'}
            color={tone}
            size={20}
          />
        ) : (
          <Text style={[s.initial, { color: colors.text }]}>
            {entry.title.charAt(0).toLocaleUpperCase('id-ID')}
          </Text>
        )}
      </View>
      <View style={s.info}>
        <Text numberOfLines={2} style={s.title}>
          {entry.title}
        </Text>
        <Text style={s.date}>{compact ? entry.wallet + ' · ' + date : date}</Text>
      </View>
      <Text style={[s.amount, compact && s.compactAmount, { color: tone }]}>
        {entry.kind === 'transfer' ? '↔ ' : positive ? '+' : '−'}
        {amount}
      </Text>
      {!compact && <View style={[s.strip, { backgroundColor: accent }]} />}
    </Pressable>
  );
}
const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
    minHeight: 80,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.canvas,
    overflow: 'hidden',
  },
  compact: {
    minHeight: 68,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
    backgroundColor: colors.dock,
    borderRadius: 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
  },
  compactAmount: { ...type.money, textAlign: 'right' },
  monogram: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
  },
  initial: { ...fonts.heading, fontSize: 22 },
  info: { flexGrow: 1, flexBasis: 90, minWidth: 0, gap: 3 },
  title: { color: colors.text, ...fonts.bold, fontSize: 15 },
  date: { color: colors.muted, ...fonts.body, fontSize: 13 },
  amount: {
    marginLeft: 'auto',
    flexShrink: 1,
    maxWidth: '100%',
    ...fonts.bold,
    color: colors.text,
    fontSize: 14,
  },
  strip: { width: 5, position: 'absolute', right: 0, top: 0, bottom: 0 },
});
