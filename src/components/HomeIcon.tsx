import { SymbolView } from 'expo-symbols';
import { Platform, type ColorValue } from 'react-native';
import { Glyph } from './Glyph';

const names = {
  home: 'house',
  wallet: 'wallet.bifold',
  insight: 'chart.bar.xaxis',
  profile: 'person.crop.circle',
  plus: 'plus',
  transfer: 'arrow.left.arrow.right',
  assistant: 'sparkle',
  calendar: 'calendar',
  eye: 'eye',
  eyeOff: 'eye.slash',
} as const;

export function HomeIcon({
  name,
  color,
  size = 18,
}: {
  name: keyof typeof names;
  color: ColorValue;
  size?: number;
}) {
  const fallback = <Glyph name={name} size={size} color={color} />;
  return Platform.OS === 'ios' ? (
    <SymbolView
      name={names[name]}
      size={size}
      tintColor={color}
      fallback={fallback}
      accessible={false}
    />
  ) : (
    fallback
  );
}
