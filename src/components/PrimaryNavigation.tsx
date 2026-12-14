import { router } from 'expo-router';
import { Platform, StyleSheet, Text, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, glass } from '../design/theme';
import { copy } from '../localization/id';
import { GlassButton, GlassContainer, GlassSurface } from './Glass';
import { HomeIcon } from './HomeIcon';

const destinations = {
  home: '/',
  wallet: '/dompet',
  insight: '/statistik',
  profile: '/profil',
} as const;

type Destination = keyof typeof destinations;
const keys = Object.keys(destinations) as Destination[];

export function PrimaryNavigation({ selected }: { selected: Destination }) {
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
        gap: 10,
        marginTop: 5,
        marginBottom: Math.max(18, bottom),
      }}
    >
      <GlassSurface style={[styles.surface, fontScale > 1.4 && { flexWrap: 'wrap' }]}>
        {keys.map((key) => {
          const current = key === selected;
          const color = current ? colors.link : colors.muted;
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
                current && styles.selected,
              ]}
            >
              <HomeIcon name={key} size={17} color={color} />
              <Text style={[styles.label, { color }]}>{copy[key]}</Text>
            </GlassButton>
          );
        })}
      </GlassSurface>
      <FloatingActionButton />
    </GlassContainer>
  );
}

function FloatingActionButton() {
  return (
    <GlassSurface material="tinted">
      <GlassButton
        accessibilityLabel="Tambah transaksi"
        onPress={() => router.push('/transaksi')}
        style={styles.fab}
      >
        <HomeIcon name="plus" size={25} color={colors.link} />
      </GlassButton>
    </GlassSurface>
  );
}
const styles = StyleSheet.create({
  surface: { flex: 1, flexDirection: 'row', padding: 4 },
  tab: { flex: 1, flexBasis: 0, gap: glass.spacing.label, paddingVertical: 5 },
  selected: { backgroundColor: colors.selected },
  fab: { width: 52, height: 52 },
  label: {
    ...type.nav,
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
    maxWidth: '100%',
    ...Platform.select({ web: { overflowWrap: 'anywhere' } }),
  },
});
