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
  accent: string;
}) {
  const circumference = 2 * Math.PI * 36;
  const percent = Math.round(fraction * 100) + '%';
  return (
    <View accessible accessibilityLabel={name + ', ' + percent} style={s.root}>
      <View style={s.ring}>
        <View style={{ transform: [{ rotate: '-90deg' }] }}>
          <Svg width={84} height={84} viewBox="0 0 84 84">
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
        <View style={s.center}>
          <Text style={s.value}>{percent}</Text>
        </View>
      </View>
      <Text numberOfLines={1} style={s.label}>
        {name}
      </Text>
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', gap: 6 },
  ring: { width: 84, height: 84 },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  value: { color: colors.text, fontFamily: fonts.bold, fontSize: 19 },
  label: { color: colors.muted, fontFamily: fonts.body, fontSize: 13 },
});
