import { useFonts } from 'expo-font';
import type { TextStyle } from 'react-native';

export const source = {
  ink: '#212946', midnight: '#181D31', lavender: '#E8D9EC', purple: '#BD9BC7',
  lilac: '#E1CDE7', peach: '#FBAE84', terracotta: '#B26439', surface: '#F3F3FB',
  slate: '#5B6589', grey: '#9CA2BA', white: '#FFFFFF', red: '#EF6F67',
};

export const geometry = {
  margin: 24, homeGap: 32, statsGap: 30, walletWidth: 201, walletHeight: 256,
  walletRadius: 24, walletGap: 24, metricHeight: 88, metricRadius: 16,
  metricGap: 17, rowHeight: 72, buttonWidth: 200, buttonHeight: 52, buttonRadius: 40,
};

export const palettes = {
  light: {
    canvas: source.white, ink: source.ink, muted: source.slate, panel: source.surface,
    divider: '#D9DBE8', primary: source.midnight, onPrimary: source.white,
    income: '#24654B', expense: '#9B3D35', transfer: '#634274',
    incomeSurface: '#E5F3EC', expenseSurface: '#FCEAE5', transferSurface: '#EFE3F4', calendarSurface: '#E5EDF9', calendar: '#34557C',
    incomePlot: '#80618E', expensePlot: '#A5542E',
  },
  dark: {
    canvas: source.midnight, ink: '#F6F3FC', muted: '#BCC3DD', panel: '#252D48',
    divider: '#404A65', primary: source.lavender, onPrimary: source.midnight,
    income: '#A0DEC1', expense: '#FFB7A9', transfer: '#E5BDF3',
    incomeSurface: '#243E37', expenseSurface: '#49323B', transferSurface: '#392E50', calendarSurface: '#243850', calendar: '#BBD7FA',
    incomePlot: source.purple, expensePlot: source.peach,
  },
};
export type Palette = typeof palettes.light;

const fonts = {
  Jakarta400: require('./fonts/PlusJakartaSans-Regular.ttf'),
  Jakarta700: require('./fonts/PlusJakartaSans-Bold.ttf'),
  Jakarta800: require('./fonts/PlusJakartaSans-ExtraBold.ttf'),
};
export function useJakarta() { return useFonts(fonts); }

function text(fontSize: number, weight: 400 | 700 | 800 = 700): TextStyle {
  return { fontFamily: `Jakarta${weight}`, fontSize, lineHeight: fontSize * 1.3 };
}

export const type = {
  balance: text(32, 800), walletMoney: text(22, 800),
  h1: text(32), h2: text(26), h3: text(24), h4: text(20), h5: text(16),
  body: text(14, 400), strong: text(14), small: text(12, 400), nav: text(11),
};
