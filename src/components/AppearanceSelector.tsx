import { Platform, Text, View } from 'react-native';
import { useAppearance } from '../design/ThemeProvider';
import { colors, type } from '../design/theme';
import { GlassSurface, GlassButton } from './Glass';
import { ScreenSection } from './ScreenSection';
import { ui } from './controls';

export function AppearanceSelector() {
  const { preference, select, failed } = useAppearance();
  return (
    <ScreenSection title="Tampilan">
      <GlassSurface style={{ padding: 4, borderRadius: 24 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {(
            [
              ['system', 'Sistem'],
              ['light', 'Terang'],
              ['dark', 'Gelap'],
            ] as const
          ).map(([value, label]) => (
            <GlassButton
              key={value}
              accessibilityState={{ selected: preference === value }}
              aria-pressed={Platform.OS === 'web' ? preference === value : undefined}
              onPress={() => select(value)}
              style={{
                flexGrow: 1,
                flexBasis: 80,
                backgroundColor: preference === value ? colors.selected : 'transparent',
              }}
            >
              <Text
                style={[type.button, { color: preference === value ? colors.link : colors.text }]}
              >
                {label}
              </Text>
            </GlassButton>
          ))}
        </View>
      </GlassSurface>
      {failed && <Text style={ui.error}>Tampilan hanya berlaku selama sesi ini.</Text>}
    </ScreenSection>
  );
}
