import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/design/theme';
import { formatDate } from '@/localization/id';
import { formatRupiah } from '@/utils/rupiah';
import type { Entry } from '@/types/finance';

export function TransactionRow({
  compact = false,
  entry,
  accent,
  onPress,
}: {
  compact?: boolean;
  entry: Entry;
  accent: string;
  onPress(): void;
}) {
  const positive = entry.kind === 'income' || entry.kind === 'increase';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [s.row, compact && s.compact, pressed && { opacity: 0.8 }]}
    >
      <View style={[s.monogram, { backgroundColor: accent + '23' }]}>
        <Text style={[s.initial, { color: accent }]}>
          {entry.title.charAt(0).toLocaleUpperCase('id-ID')}
        </Text>
      </View>
      <View style={s.info}>
        <Text numberOfLines={2} style={s.title}>
          {entry.title}
        </Text>
        <Text style={s.date}>{formatDate(entry.occurredAt)}</Text>
      </View>
      <Text style={[s.amount, compact && s.compactAmount, positive && { color: colors.positive }]}>
        {entry.kind === 'transfer' ? '↔ ' : positive ? '+' : '−'}
        {formatRupiah(entry.amount)}
      </Text>
      <View style={[s.strip, { backgroundColor: accent }]} />
    </Pressable>
  );
}
const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 80,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.canvas,
    overflow: 'hidden',
  },
  compact: { minHeight: 62, paddingHorizontal: 10, paddingVertical: 8, gap: 8 },
  compactAmount: { maxWidth: '59%', flexShrink: 1, textAlign: 'right' },
  monogram: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  initial: { fontFamily: fonts.heading, fontSize: 22 },
  info: { flex: 1, gap: 3 },
  title: { color: colors.text, fontFamily: fonts.bold, fontSize: 15 },
  date: { color: colors.muted, fontFamily: fonts.body, fontSize: 12 },
  amount: { fontFamily: fonts.bold, color: colors.text, fontSize: 14 },
  strip: { width: 5, position: 'absolute', right: 0, top: 0, bottom: 0 },
});
