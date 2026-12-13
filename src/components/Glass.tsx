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

export function GlassSurface({ style, children, ...props }: ViewProps) {
  const enabled = useNativeGlass(useContext(GlassEnabled));
  const { scheme } = useAppearance();
  const palette = scheme === 'dark' ? dark : light;

  return (
    <View
      {...props}
      style={[
        styles.surface,
        { boxShadow: palette.shadow },
        enabled && styles.nativeSurface,
        style,
      ]}
    >
      {enabled && (
        <>
          <GlassView
            accessible={false}
            pointerEvents="none"
            style={styles.effect}
            colorScheme={scheme}
            glassEffectStyle={'regular'}
            tintColor={palette.glass + '40'}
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
