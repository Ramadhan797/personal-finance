import { useFonts } from 'expo-font';
import type { TextStyle } from 'react-native';

export const source = {
  ink: '#212946', midnight: '#181D31', lavender: '#E8D9EC', purple: '#BD9BC7',
  lilac: '#E1CDE7', peach: '#FBAE84', terracotta: '#B26439', surface: '#F3F3FB',
  slate: '#5B6589', grey: '#9CA2BA', white: '#FFFFFF', red: '#EF6F67',
};

export const geometry = {
  margin: 24, homeGap: 32, statsGap: 30, walletWidth: 201, walletHeight: 256,
  walletRadius: 24, walletGap: 24, metricHeight: 104, metricRadius: 16,
  metricGap: 17, rowHeight: 72, buttonWidth: 200, buttonHeight: 52, buttonRadius: 40,
};

export const palettes = {
  light: {
    canvas: source.white, ink: source.ink, muted: source.slate, panel: source.surface,
    divider: '#D9DBE8', primary: source.midnight, onPrimary: source.white,
    income: '#24654B', expense: '#9B3D35', transfer: '#634274',
    incomePlot: '#80618E', expensePlot: '#A5542E',
  },
  dark: {
    canvas: source.midnight, ink: '#F6F3FC', muted: '#BCC3DD', panel: '#252D48',
    divider: '#404A65', primary: source.lavender, onPrimary: source.midnight,
    income: '#A0DEC1', expense: '#FFB7A9', transfer: '#E5BDF3',
    incomePlot: source.purple, expensePlot: source.peach,
  },
};
export type Palette = typeof palettes.light;

const fonts = {
  Poppins400: require('./fonts/Poppins-Regular.ttf'),
  Poppins600: require('./fonts/Poppins-SemiBold.ttf'),
};
export function usePoppins() { return useFonts(fonts); }

function text(fontSize: number, emphasized = true): TextStyle {
  return { fontFamily: emphasized ? 'Poppins600' : 'Poppins400', fontSize, lineHeight: fontSize * 1.3 };
}

export const type = {
  h1: text(32), h2: text(26), h3: text(24), h4: text(20), h5: text(16),
  body: text(14, false), strong: text(14), small: text(12, false), nav: text(11),
};
