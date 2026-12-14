import type { ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, glass, space, type } from '../design/theme';
import { useShowcaseTheme } from './appearance';

export function Material({
  kind = 'control',
  style,
  ...props
}: ViewProps & { kind?: 'control' | 'tinted' | 'frosted' }) {
  const web = Platform.OS === 'web';
  // Expo web maps dataSet to the shared material stylesheet.
  const data = web ? { dataSet: { financeGlass: kind } } : {};
  const solid =
    kind === 'tinted' ? colors.tintSolid : kind === 'frosted' ? colors.frost : colors.glass;
  return (
    <View {...props} {...data} style={[s.material, !web && { backgroundColor: solid }, style]} />
  );
}

export function Screen({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const { scheme, select } = useShowcaseTheme();
  const safe = useSafeAreaInsets();
  return (
    <ScrollView
      style={s.screen}
      testID="showcase-scroll"
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[s.scroll, { paddingTop: safe.top + space.md }]}
    >
      <View style={s.column}>
        <View style={s.toolbar}>
          <Text style={s.appName}>Komponen UI</Text>
          <View style={s.themeChooser}>
            {(['light', 'dark'] as const).map((option) => (
              <Pressable
                key={option}
                accessibilityRole="button"
                accessibilityState={{ selected: scheme === option }}
                aria-pressed={scheme === option}
                onPress={() => select(option)}
                style={[s.themeOption, scheme === option && s.selected]}
              >
                <Text style={[s.small, scheme === option && s.link]}>
                  {option === 'light' ? 'Terang' : 'Gelap'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View style={s.intro}>
          <Text accessibilityRole="header" style={s.heading}>
            {title}
          </Text>
          <Text style={s.subtitle}>{subtitle}</Text>
        </View>
        {children}
      </View>
    </ScrollView>
  );
}

export function Pair({
  title,
  current,
  proposed,
  native,
}: {
  title: string;
  current: ReactNode;
  proposed: ReactNode;
  native: string;
}) {
  const platformLabel = Platform.OS === 'ios' ? native : 'Simulasi web';
  return (
    <View style={s.group}>
      <Text accessibilityRole="header" style={s.sectionTitle}>
        {title}
      </Text>
      <View style={s.pair}>
        <View style={s.example}>
          <Text style={s.caption}>Apple Glass 3.2</Text>
          {current}
        </View>
        <View style={[s.example, s.proposal]}>
          <Text style={[s.caption, s.link]}>{platformLabel}</Text>
          {proposed}
        </View>
      </View>
    </View>
  );
}

export function Action({
  title,
  onPress,
  selected,
  primary = false,
  rounded = false,
}: {
  title: string;
  onPress: () => void;
  selected?: boolean;
  primary?: boolean;
  rounded?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={selected === undefined ? undefined : { selected }}
      aria-pressed={selected}
      onPress={onPress}
      style={({ pressed }) => [
        s.action,
        rounded && s.rounded,
        primary && s.primary,
        selected && s.selected,
        pressed && s.pressed,
      ]}
    >
      <Text style={[s.label, primary && s.primaryText]}>{title}</Text>
    </Pressable>
  );
}

export function InlineStatus({ children }: { children: ReactNode }) {
  return (
    <Text accessibilityLiveRegion="polite" aria-live="polite" style={s.status}>
      {children}
    </Text>
  );
}

export const common = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, alignItems: 'center' },
  text: { ...type.body, color: colors.text },
  detail: { ...type.secondary, color: colors.muted, lineHeight: 19 },
  money: { ...type.money, color: colors.text },
});

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  scroll: { alignItems: 'center', paddingHorizontal: space.lg, paddingBottom: space.xl },
  column: { width: '100%', maxWidth: 850, gap: space.xl },
  toolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: space.sm,
  },
  appName: { ...type.secondary, fontWeight: '600', color: colors.muted },
  themeChooser: {
    flexDirection: 'row',
    paddingHorizontal: 3,
    backgroundColor: colors.panel,
    borderRadius: 18,
  },
  themeOption: {
    minHeight: glass.target,
    minWidth: 62,
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
  },
  selected: { backgroundColor: colors.selected },
  small: { ...type.secondary, color: colors.text },
  link: { color: colors.link },
  intro: {
    gap: space.xs,
    paddingBottom: space.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
  },
  heading: { ...type.page, color: colors.text },
  subtitle: { ...type.secondary, color: colors.muted, lineHeight: 20 },
  group: { gap: space.sm },
  pair: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  sectionTitle: { ...type.section, color: colors.text },
  example: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 330,
    minWidth: 0,
    backgroundColor: colors.dock,
    padding: space.md,
    gap: space.sm,
    borderRadius: glass.radius.card,
    borderColor: colors.separator,
    borderWidth: StyleSheet.hairlineWidth,
  },
  proposal: { borderColor: colors.link },
  caption: { ...type.secondary, fontWeight: '600', color: colors.muted },
  material: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    borderRadius: glass.radius.surface,
  },
  action: {
    minWidth: glass.target,
    minHeight: glass.target,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: 14,
    backgroundColor: colors.panel,
  },
  rounded: { borderRadius: glass.radius.button },
  primary: { backgroundColor: colors.link },
  primaryText: { color: colors.canvas },
  pressed: { opacity: 0.72 },
  label: { ...type.button, fontSize: 14, color: colors.text, textAlign: 'center' },
  status: { ...type.secondary, color: colors.link, lineHeight: 18 },
});
