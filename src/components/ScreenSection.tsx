import { StyleSheet, Text, View, type ViewProps } from 'react-native';
import { colors, fonts } from '../design/theme';
import { ui } from './controls';

export function ScreenSection({
  title,
  children,
  style,
  ...props
}: ViewProps & { title?: string }) {
  return (
    <View {...props} style={[ui.card, styles.section, style]}>
      {title && (
        <Text accessibilityRole="header" style={ui.title}>
          {title}
        </Text>
      )}
      {children}
    </View>
  );
}

export function MetricRows({ rows }: { rows: readonly { label: string; value: string }[] }) {
  return (
    <View>
      {rows.map(({ label, value }, index) => (
        <View key={index} style={styles.metric}>
          <Text style={ui.label}>{label}</Text>
          <Text style={styles.value}>{value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { borderWidth: 1, borderColor: colors.line, gap: 12 },
  metric: { paddingVertical: 10, borderTopWidth: 1, borderColor: colors.line, gap: 3 },
  value: { color: colors.text, fontFamily: fonts.bold, fontSize: 17 },
});
