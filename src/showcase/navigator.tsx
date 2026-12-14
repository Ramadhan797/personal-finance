import { router, Stack, usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeIcon } from '../components/HomeIcon';
import { colors, glass, space, type } from '../design/theme';
import { Material } from './primitives';
import { tabs } from './tabs';

export function ShowcaseNavigator() {
  const current = usePathname().replace(/\/$/, '') || '/';
  const insets = useSafeAreaInsets();
  return (
    <View style={s.root}>
      <Stack screenOptions={{ headerShown: false, animation: 'none' }} />
      {current !== '/diagnostics' && (
        <View style={[s.footer, { paddingBottom: Math.max(insets.bottom, space.sm) }]}>
          <Material style={s.bar} testID="showcase-navigation">
            {tabs.map((tab) => {
              const active = current === tab.href;
              const color = active ? colors.link : colors.muted;
              return (
                <Pressable
                  key={tab.route}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  onPress={() => {
                    if (!active) router.replace(tab.href);
                  }}
                  style={[s.tab, active && s.selected]}
                >
                  <HomeIcon name={tab.icon} color={color} size={20} />
                  <Text style={[s.label, { color }]}>{tab.title}</Text>
                </Pressable>
              );
            })}
          </Material>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  footer: { paddingHorizontal: space.lg, alignItems: 'center' },
  bar: { width: '100%', maxWidth: 462, flexDirection: 'row', padding: 4 },
  tab: {
    flex: 1,
    minWidth: glass.target,
    minHeight: glass.target,
    gap: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.selected, borderRadius: glass.radius.button },
  label: { ...type.nav, textAlign: 'center' },
});
