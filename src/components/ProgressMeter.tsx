import { StyleSheet, View } from 'react-native';
import { colors } from '../design/theme';

export function ProgressMeter({
  label,
  percent,
  color,
}: {
  label: string;
  percent: number;
  color: string;
}) {
  const fill = Math.max(0, Math.min(100, percent));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{
        min: 0,
        max: 100,
        now: fill,
        text: percent.toLocaleString('id-ID') + '%',
      }}
      style={styles.track}
    >
      <View style={[styles.fill, { width: `${fill}%`, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 8, borderRadius: 5, backgroundColor: colors.ring, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
});
