import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { dark, light } from '../design/theme';
import { useShowcaseTheme } from './appearance';

export function useGlassAppearance() {
  const { scheme } = useShowcaseTheme();
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    if (!isLiquidGlassAvailable() || !isGlassEffectAPIAvailable()) return;
    let motion: boolean | undefined;
    let transparency: boolean | undefined;
    let mounted = true;
    const update = () => {
      if (mounted) setAllowed(motion === false && transparency === false);
    };
    const motionSub = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      motion = value;
      update();
    });
    const transparencySub = AccessibilityInfo.addEventListener(
      'reduceTransparencyChanged',
      (value) => {
        transparency = value;
        update();
      },
    );
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        motion ??= value;
        update();
      })
      .catch(() => {});
    void AccessibilityInfo.isReduceTransparencyEnabled()
      .then((value) => {
        transparency ??= value;
        update();
      })
      .catch(() => {});
    return () => {
      mounted = false;
      motionSub.remove();
      transparencySub.remove();
    };
  }, []);
  return { allowed, scheme, palette: scheme === 'dark' ? dark : light };
}
