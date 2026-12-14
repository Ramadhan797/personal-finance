import { SymbolView } from 'expo-symbols';
import { Platform, StyleSheet } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { hero, type Palette } from './theme';

const symbols = {
  sun: { sf: 'sun.max', path: 'M12 2.5v2m0 15v2m9.5-9.5h-2m-15 0h-2m16.2-6.7-1.4 1.4M6.7 17.3l-1.4 1.4m13.4 0-1.4-1.4M6.7 6.7 5.3 5.3M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z' },
  moon: { sf: 'moon', path: 'M20.5 14.5A8.7 8.7 0 0 1 9.5 3.5a8.7 8.7 0 1 0 11 11Z' },
  grid: { sf: 'square.grid.2x2', path: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z' },
  bank: { sf: 'building.columns', path: 'm3 8 9-5 9 5v2H3zM5 13v5m4-5v5m6-5v5m4-5v5M3 21h18' },
} as const;

export function UtilityIcon({ name, color, size = 18 }: {
  name: keyof typeof symbols;
  color: string;
  size?: number;
}) {
  const { sf, path } = symbols[name];
  const fallback = (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden accessible={false}>
      <Path d={path} fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
  return Platform.OS === 'ios'
    ? <SymbolView name={sf} size={size} tintColor={color} fallback={fallback} accessible={false} />
    : fallback;
}

export function BrandMark() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" aria-hidden accessible={false}>
      <Path d="M4 19V8.2L12.3 5v3.5L7.6 10.3v2l4.7-1.8v3.2l-4.7 1.8v2.1Zm9.8-3.5V8.2L20 5.8v3.6l-2.6 1v3.7Z" fill={hero.accentInk} />
    </Svg>
  );
}

const contourRadii = [37, 47, 57, 67, 77, 87, 97, 107, 117, 127, 137];

export function BalanceArtwork({ palette }: { palette: Palette }) {
  return (
    <>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} viewBox="0 0 360 160"
        preserveAspectRatio="none" aria-hidden accessible={false} pointerEvents="none">
        <Defs>
          <LinearGradient id="balance-gradient" x1="4%" y1="70%" x2="100%" y2="12%">
            <Stop offset="0%" stopColor={palette.heroStart} />
            <Stop offset="100%" stopColor={palette.heroEnd} />
          </LinearGradient>
        </Defs>
        <Rect width="360" height="160" fill="url(#balance-gradient)" />
      </Svg>
      <Svg width={180} height={168} viewBox="0 0 180 168" aria-hidden accessible={false}
        pointerEvents="none" style={{ position: 'absolute', top: 0, right: 0 }}>
        {contourRadii.map((radius, index) => (
          <Ellipse key={radius} cx={146} cy={43} rx={radius} ry={radius * 0.59}
            rotation={-52} originX={146} originY={43} fill="none" stroke={hero.motif}
            strokeOpacity={0.12 + (contourRadii.length - index) * 0.012} strokeWidth={0.75} />
        ))}
      </Svg>
    </>
  );
}
