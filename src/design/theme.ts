import { DynamicColorIOS, Platform, type ColorValue } from 'react-native';

export const light = {
  canvas: '#F5F5F7',
  dock: '#FFFFFF',
  panel: '#EDEDF1',
  text: '#17171B',
  muted: '#53545F',
  line: '#D9D9E1',
  accent: '#3468B8',
  link: '#2455A0',
  positive: '#226547',
  expense: '#D70015',
  incomeText: '#226547',
  warning: '#945000',
  destructive: '#BF0013',
  disabled: '#777780',
  selected: '#DFE8F7',
  ring: '#E0E1E9',
  backdrop: '#F5F5F7',
  overlay: '#12121D80',
  teal: '#00747F',
  violet: '#6440B9',
  glass: '#FAFBFD',
  frost: '#F3F6FB',
  separator: '#D9D9E1',
  chartIncome: '#3468B8',
  chartExpense: '#858896',
  shadow: '0px 4px 12px rgba(12,25,52,0.10)',
  glassEdge: '#FFFFFFD9',
  glassControl: '#FFFFFF98',
  glassFrost: '#F8FAFCCC',
  glassTint: '#BBD3F5C9',
  tintSolid: '#D6E6FB',
};
export const dark: typeof light = {
  canvas: '#09090B',
  dock: '#202127',
  panel: '#25252D',
  text: '#F4F4F6',
  muted: '#B4B5C2',
  line: '#33343D',
  accent: '#8CAEEC',
  link: '#A0C2FC',
  positive: '#9ADAB6',
  expense: '#FF6961',
  incomeText: '#9ADAB6',
  warning: '#FFBC65',
  destructive: '#FF827B',
  disabled: '#91919D',
  selected: '#202944',
  ring: '#353641',
  backdrop: '#09090B',
  overlay: '#000000A6',
  teal: '#5DD6DC',
  violet: '#C8A7FF',
  glass: '#22232C',
  frost: '#222630',
  separator: '#33343D',
  chartIncome: '#8CAEEC',
  chartExpense: '#818590',
  shadow: '0px 4px 12px rgba(0,0,0,0.32)',
  glassEdge: '#CBD4E935',
  glassControl: '#262731AE',
  glassFrost: '#1D202BC4',
  glassTint: '#284775D4',
  tintSolid: '#263E64',
};

// StyleSheet statis ikut perubahan tampilan tanpa membuat ulang pohon navigasi.
export const tokens = Object.keys(light) as (keyof typeof light)[];
const adaptive = (key: keyof typeof light): ColorValue => {
  if (Platform.OS === 'web') return 'var(--finance-' + key + ')';
  if (Platform.OS === 'ios') return DynamicColorIOS({ light: light[key], dark: dark[key] });
  return light[key];
};
const palette = Object.fromEntries(
  tokens.filter((k) => k !== 'shadow').map((k) => [k, adaptive(k)]),
) as Record<Exclude<keyof typeof light, 'shadow'>, ColorValue>;
export const colors = {
  ...palette,
  gold: palette.link,
  amber: palette.warning,
  coral: palette.expense,
};
export const accents = [colors.link, colors.teal, colors.violet] as const;
const fontFamily = Platform.select({
  web: 'Inter, Arial, "Liberation Sans", sans-serif',
  ios: 'System',
  default: 'sans-serif',
});
export const fonts = {
  body: { fontFamily, fontWeight: '400' },
  bold: { fontFamily, fontWeight: '600' },
  heading: { fontFamily, fontWeight: '700' },
} as const;
export const type = {
  page: { ...fonts.heading, fontSize: 34, letterSpacing: -1 },
  hero: {
    ...fonts.bold,
    fontSize: 36,
    letterSpacing: -1,
    fontVariant: ['tabular-nums'] as ['tabular-nums'],
    ...Platform.select({ web: { overflowWrap: 'anywhere' as const } }),
  },
  section: { ...fonts.bold, fontSize: 20 },
  money: { ...fonts.bold, fontSize: 17, fontVariant: ['tabular-nums'] as ['tabular-nums'] },
  body: { ...fonts.body, fontSize: 17 },
  button: { ...fonts.bold, fontSize: 16 },
  secondary: { ...fonts.body, fontSize: 13 },
  nav: { fontFamily, fontSize: 11, fontWeight: '500' },
} as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const glass = {
  spacing: { edge: 12, inset: 8, label: 4 },
  radius: { surface: 32, button: 26, card: 22 },
  target: 44,
} as const;
