import { useFonts } from 'expo-font';
import { Platform } from 'react-native';

const fonts = {
  Lato400: require('./fonts/Lato-Regular.ttf'),
  Lato700: require('./fonts/Lato-Bold.ttf'),
  Lato900: require('./fonts/Lato-Black.ttf'),
};

export function useLatoFonts() {
  return useFonts(fonts);
}

export const wrap = { flexShrink: 1, ...Platform.select({ web: { overflowWrap: 'anywhere' as const } }) };
