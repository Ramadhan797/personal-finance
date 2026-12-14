import { router } from 'expo-router';
import { Platform, StyleSheet, Text, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, glass } from '../design/theme';
import { copy } from '../localization/id';
import { GlassButton, GlassContainer, GlassSurface } from './Glass';
import { HomeIcon } from './HomeIcon';
import { useHomeGlass } from '../design/homeGlass';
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
  const appleGlass = selected === 'home' || selected === 'insight';
  const home = useHomeGlass();
  const { fontScale } = useWindowDimensions();
  const { bottom, left, right } = useSafeAreaInsets();

  return (
    <GlassContainer
      testID="primary-navigation"
      style={{
        marginLeft: left + glass.spacing.edge,
        marginRight: right + glass.spacing.edge,
        flexDirection: 'row',
        alignItems: 'center',
        gap: appleGlass ? 10 : 8,
        marginTop: appleGlass ? 5 : 8,
        marginBottom: Math.max(appleGlass ? 18 : 12, bottom),
      }}
    >
      <GlassSurface
        material={appleGlass ? 'home' : undefined}
        style={[styles.surface, fontScale > 1.4 && { flexWrap: 'wrap' }]}
      >
        {keys.map((key) => {
          const current = key === selected;
          const color = current
            ? appleGlass
              ? home.blue
              : colors.gold
            : appleGlass
              ? home.muted
              : colors.muted;
          const Icon = appleGlass ? HomeIcon : Glyph;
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
              style={[
                styles.tab,
                fontScale > 1.4 && { flexBasis: '45%' },
                current && (appleGlass ? { backgroundColor: home.selected } : styles.selected),
              ]}
            >
              <Icon name={key} size={appleGlass ? 17 : 20} color={color} />
              <Text style={[styles.label, appleGlass && styles.homeLabel, { color }]}>
                {copy[key]}
              </Text>
            </GlassButton>
          );
        })}
      </GlassSurface>
      <FloatingActionButton appleGlass={appleGlass} />
    </GlassContainer>
  );
}

export function FloatingActionButton({ appleGlass = false }: { appleGlass?: boolean }) {
  const home = useHomeGlass();
  return (
    <GlassSurface
      material={appleGlass ? 'homeTinted' : undefined}
      style={appleGlass ? undefined : { backgroundColor: colors.link, borderWidth: 0 }}
    >
      <GlassButton
        accessibilityLabel="Tambah transaksi"
        onPress={() => router.push('/transaksi')}
        style={{ width: appleGlass ? 52 : 56, height: appleGlass ? 52 : 56 }}
      >
        {appleGlass ? (
          <HomeIcon name="plus" size={25} color={home.blue} />
        ) : (
          <Glyph name="plus" size={31} color={colors.dock} />
        )}
      </GlassButton>
    </GlassSurface>
  );
}
const styles = StyleSheet.create({
  surface: { flex: 1, flexDirection: 'row', padding: 4 },
  tab: { flex: 1, flexBasis: 0, gap: glass.spacing.label, paddingVertical: 5 },
  selected: { backgroundColor: colors.selected },
  homeLabel: { fontSize: 10, fontWeight: '600' },
  label: {
    ...type.nav,
    textAlign: 'center',
    maxWidth: '100%',
    ...Platform.select({ web: { overflowWrap: 'anywhere' } }),
  },
});
