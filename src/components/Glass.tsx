import { useAppearance } from '../design/ThemeProvider';
import { createContext, useContext, useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type ViewProps,
} from 'react-native';
import {
  GlassContainer as NativeContainer,
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from 'expo-glass-effect';
import { useHomeGlass } from '../design/homeGlass';
import { LinearGradient } from 'expo-linear-gradient';
import { glass, colors, light, dark } from '../design/theme';

const GlassEnabled = createContext<boolean | undefined>(undefined);

function useNativeGlass(inherited?: boolean) {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (inherited !== undefined || Platform.OS !== 'ios') return;
    try {
      if (!isLiquidGlassAvailable() || !isGlassEffectAPIAvailable()) return;
    } catch {
      // Build lama dapat belum memuat modul native.
      return;
    }

    let active = true;
    let transparency: boolean | undefined;
    let motion: boolean | undefined;
    function update() {
      if (active) setEnabled(transparency === false && motion === false);
    }
    const transparencyEvent = AccessibilityInfo.addEventListener(
      'reduceTransparencyChanged',
      (value) => {
        transparency = value;
        update();
      },
    );
    const motionEvent = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      motion = value;
      update();
    });
    void AccessibilityInfo.isReduceTransparencyEnabled()
      .then((value) => {
        transparency ??= value;
        update();
      })
      .catch(() => {});
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        motion ??= value;
        update();
      })
      .catch(() => {});
    return () => {
      active = false;
      transparencyEvent.remove();
      motionEvent.remove();
    };
  }, [inherited]);
  return inherited ?? enabled;
}

export function GlassContainer({ children, ...props }: ViewProps) {
  const enabled = useNativeGlass();
  return (
    <GlassEnabled.Provider value={enabled}>
      {enabled ? (
        <NativeContainer spacing={glass.spacing.inset} {...props}>
          {children}
        </NativeContainer>
      ) : (
        <View {...props}>{children}</View>
      )}
    </GlassEnabled.Provider>
  );
}

export function GlassSurface({
  style,
  children,
  material,
  ...props
}: ViewProps & { material?: 'home' | 'homeTinted' }) {
  const enabled = useNativeGlass(useContext(GlassEnabled));
  const { scheme } = useAppearance();
  const palette = scheme === 'dark' ? dark : light;
  const home = useHomeGlass();
  const tinted = material === 'homeTinted';

  return (
    <View
      {...props}
      style={[
        styles.surface,
        { boxShadow: material ? home.shadow : palette.shadow },
        material && { borderColor: home.line, backgroundColor: home.dock, overflow: 'visible' },
        enabled && styles.nativeSurface,
        style,
      ]}
    >
      {!enabled && material && (
        <View pointerEvents="none" accessible={false} style={styles.materialLayer}>
          <LinearGradient
            colors={tinted ? [home.edge, home.tint] : [home.edge, home.dock]}
            start={{ x: 0.15, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </View>
      )}
      {enabled && (
        <>
          <GlassView
            accessible={false}
            pointerEvents="none"
            style={styles.effect}
            colorScheme={scheme}
            glassEffectStyle={'regular'}
            tintColor={tinted ? home.tint : material ? home.dock : palette.glass + '40'}
            isInteractive={false}
          />
        </>
      )}
      {children}
    </View>
  );
}

export function GlassButton({ style, ...props }: PressableProps) {
  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      style={(state) => [
        styles.button,
        typeof style === 'function' ? style(state) : style,
        state.pressed && styles.pressed,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  surface: {
    backgroundColor: colors.glass,
    borderColor: colors.separator,
    borderWidth: 1,
    borderRadius: glass.radius.surface,
    overflow: 'hidden',
  },
  nativeSurface: { backgroundColor: 'transparent' },

  materialLayer: {
    ...StyleSheet.absoluteFill,
    borderRadius: glass.radius.surface,
    overflow: 'hidden',
  },
  effect: {
    ...StyleSheet.absoluteFill,
    borderRadius: glass.radius.surface,
  },
  button: {
    minWidth: glass.target,
    minHeight: glass.target,
    borderRadius: glass.radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors.ring },
});
