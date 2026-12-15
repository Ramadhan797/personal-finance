import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

export type Stops = readonly [string, string];

export function Shape({ path, stops, width, height, gradientEnd = "80%" }: {
  path: string;
  stops: Stops;
  width: number;
  height: number;
  gradientEnd?: string;
}) {
  const id = 'violet-gradient-' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none" pointerEvents="none" aria-hidden accessible={false}
      style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id={id} x1="0%" y1="0%" x2={gradientEnd} y2="100%">
          <Stop offset="0%" stopColor={stops[0]} />
          <Stop offset="100%" stopColor={stops[1]} />
        </LinearGradient>
      </Defs>
      <Path d={path} fill={`url(#${id})`} />
    </Svg>
  );
}
