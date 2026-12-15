import { router } from 'expo-router';
import { Platform, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, glass } from '../design/theme';
import { copy } from '../localization/id';
import { GlassButton, GlassContainer, GlassSurface } from './Glass';
import { Glyph } from './Glyph';

const destinations = {
  home: '/',
  wallet: '/dompet',
  insight: '/statistik',
  profile: '/profil',
} as const;

type Destination = keyof typeof destinations;
const keys = Object.keys(destinations) as Destination[];

export function PrimaryNavigation({ selected }: { selected: Destination }) {
  const { bottom, left, right } = useSafeAreaInsets();

  return (
    <GlassContainer
      testID="primary-navigation"
      style={{
        marginLeft: left + glass.spacing.edge,
        marginRight: right + glass.spacing.edge,
        marginTop: 6,
        marginBottom: Math.max(12, bottom),
      }}
    >
      <GlassSurface style={styles.surface}>
        {keys.map((key) => {
          const current = key === selected;
          const color = current ? colors.gold : colors.muted;
          return (
            <GlassButton
              key={key}
              accessibilityLabel={copy[key]}
              accessibilityState={{ selected: current }}
              {...(Platform.OS === 'web' && current ? { 'aria-current': 'page' } : {})}
              onPress={() => {
                if (current) return;
                if (key === 'home') router.dismissTo(destinations.home);
                else router.navigate(destinations[key]);
              }}
              style={[styles.tab, current && styles.selected]}
            >
              <Glyph name={key} size={20} color={color} />
              <Text style={[styles.label, { color }]}>{copy[key]}</Text>
            </GlassButton>
          );
        })}
      </GlassSurface>
    </GlassContainer>
  );
}

const styles = StyleSheet.create({
  surface: { flexDirection: 'row', padding: 5, gap: 4 },
  tab: { flex: 1, flexBasis: 0, gap: glass.spacing.label, paddingVertical: 5 },
  selected: { backgroundColor: colors.ring },
  label: { fontFamily: fonts.bold, textAlign: 'center', fontSize: 11, maxWidth: '100%' },
});
