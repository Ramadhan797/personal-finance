import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Glyph } from './Glyph';
import { HomeIcon } from './HomeIcon';
import { colors, fonts, type } from '@/design/theme';
import { formatDate } from '@/localization/id';
import { formatRupiah } from '@/utils/rupiah';
import { movementLabels, nameKey } from '@/domain/catalog';
import type { Category, Entry } from '@/types/finance';

type SymbolName = ComponentProps<typeof HomeIcon>['name'];
const categorySymbols = new Map<string, SymbolName>([
  ['makanan', 'meal'],
  ['minuman', 'cup'],
  ['nongkrong', 'cup'],
  ['bensin', 'car'],
  ['parkir', 'car'],
  ['transportasi', 'car'],
  ['perawatan kendaraan', 'car'],
  ['belanja', 'bag'],
  ['kebutuhan harian', 'bag'],
  ['kesehatan', 'health'],
  ['pendidikan', 'book'],
  ['tagihan', 'bill'],
  ['langganan', 'bill'],
  ['internet dan pulsa', 'bill'],
  ['gaji', 'wallet'],
  ['freelance', 'wallet'],
  ['bisnis', 'wallet'],
]);
const savedSymbols = new Map<string, SymbolName>([
  ['☕', 'cup'],
  ['★', 'spark'],
  ['♥', 'heart'],
  ['▣', 'wallet'],
]);

export function categorySymbol(category?: Category) {
  return (
    category &&
    (categorySymbols.get(nameKey(category.name)) ?? savedSymbols.get(category.icon ?? ''))
  );
}

export function TransactionRow({
  compact = false,
  homeDensity = false,
  dateGrouped = false,
  entry,
  accent,
  category,
  onPress,
}: {
  compact?: boolean;
  homeDensity?: boolean;
  dateGrouped?: boolean;
  entry: Entry;
  category?: Category;
  accent: import('react-native').ColorValue;
  onPress(): void;
}) {
  const Icon = homeDensity ? HomeIcon : Glyph;
  const positive = entry.kind === 'income' || entry.kind === 'increase';
  const transfer = entry.kind === 'transfer';
  const tone = homeDensity
    ? transfer
      ? colors.link
      : positive
        ? colors.incomeText
        : colors.text
    : transfer
      ? colors.link
      : positive
        ? colors.incomeText
        : colors.expense;
  const symbol = categorySymbol(category);
  const savedIcon = category?.icon?.trim();
  const tint =
    category?.color && /^#[0-9a-f]{6}$/i.test(category.color)
      ? category.color + '29'
      : colors.panel;
  const date = formatDate(entry.occurredAt);
  const amount = formatRupiah(entry.amount);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[entry.title, movementLabels[entry.kind], amount, date].join(', ')}
      onPress={onPress}
      style={({ pressed }) => [
        s.row,
        compact && s.compact,
        homeDensity && [s.homeRow, { borderColor: colors.line }],
        pressed && { opacity: 0.8 },
      ]}
    >
      <View
        testID={compact ? 'transaction-category-icon' : undefined}
        aria-hidden
        accessibilityElementsHidden
        style={[
          s.monogram,
          { backgroundColor: compact ? tint : colors.panel },
          homeDensity && [s.homeIcon, { backgroundColor: colors.selected }],
        ]}
      >
        {compact && (symbol || !savedIcon || savedIcon.length > 4) ? (
          <Icon
            name={symbol || (transfer ? 'transfer' : positive ? 'income' : 'expense')}
            color={homeDensity ? colors.link : colors.text}
            size={homeDensity ? 15 : 18}
          />
        ) : (
          <Text
            style={[
              s.initial,
              { color: homeDensity ? colors.link : colors.text },
              homeDensity && { fontSize: 15 },
            ]}
            numberOfLines={1}
          >
            {(compact && savedIcon) || entry.title.charAt(0).toLocaleUpperCase('id-ID')}
          </Text>
        )}
      </View>
      <View style={s.info}>
        <Text
          numberOfLines={2}
          style={[s.title, homeDensity && { fontSize: 13, color: colors.text }]}
        >
          {entry.title}
        </Text>
        <Text style={[s.date, homeDensity && { fontSize: 11, color: colors.muted }]}>
          {dateGrouped ? entry.wallet : compact ? entry.wallet + ' · ' + date : date}
        </Text>
      </View>
      <Text
        style={[
          s.amount,
          compact && s.compactAmount,
          homeDensity && { fontSize: 13 },
          { color: tone },
        ]}
      >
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
  homeRow: {
    minHeight: 47,
    paddingVertical: 4,
    paddingHorizontal: 1,
    backgroundColor: 'transparent',
  },
  homeIcon: { width: 30, height: 30, borderRadius: 9 },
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
