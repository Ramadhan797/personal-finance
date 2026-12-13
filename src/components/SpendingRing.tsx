import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, fonts } from '@/design/theme';

export function SpendingRing({
  name,
  fraction,
  accent,
}: {
  name: string;
  fraction: number;
  accent: import('react-native').ColorValue;
}) {
  const circumference = 2 * Math.PI * 36;
  const percent = Math.round(fraction * 100) + '%';
  return (
    <View
      accessible
      accessibilityLabel={name + ', ' + percent + ' dari total pengeluaran'}
      style={s.root}
    >
      <View style={s.ring}>
        <View aria-hidden accessibilityElementsHidden style={s.graphic}>
          <Svg width={64} height={64} viewBox="0 0 84 84">
            <Circle
              cx={42}
              cy={42}
              r={36}
              fill={colors.canvas}
              stroke={colors.ring}
              strokeWidth={5}
            />
            {fraction > 0 && (
              <Circle
                cx={42}
                cy={42}
                r={36}
                fill="none"
                stroke={accent}
                strokeWidth={5}
                strokeLinecap="round"
                strokeDasharray={[fraction * circumference, circumference]}
              />
            )}
          </Svg>
        </View>
        <Text style={s.value}>{percent}</Text>
      </View>
      <Text style={s.label}>{name}</Text>
    </View>
  );
}
const s = StyleSheet.create({
  root: { flexGrow: 1, flexBasis: 76, minWidth: 76, alignItems: 'center', gap: 6 },
  ring: { width: '100%', minHeight: 64, alignItems: 'center', justifyContent: 'center' },
  graphic: { position: 'absolute', transform: [{ rotate: '-90deg' }] },
  value: { color: colors.text, ...fonts.bold, fontSize: 16, textAlign: 'center' },
  label: { color: colors.muted, ...fonts.body, fontSize: 12, textAlign: 'center' },
});
