import { DynamicColorIOS, Platform, type ColorValue } from 'react-native';

export const light = {
  canvas: '#F2F2F7',
  dock: '#FFFFFF',
  panel: '#E5E5EA',
  text: '#1C1C1E',
  muted: '#636366',
  line: '#D1D1D6',
  accent: '#007AFF',
  link: '#005BBF',
  positive: '#248A58',
  expense: '#D70015',
  incomeText: '#187447',
  warning: '#945000',
  destructive: '#BF0013',
  disabled: '#777780',
  selected: '#E4F0FF',
  ring: '#DFE5ED',
  backdrop: '#F2F2F7',
  overlay: '#12121D80',
  teal: '#00747F',
  violet: '#6440B9',
  glass: '#FFFFFF',
  frost: '#DFEDFF',
  separator: '#E5E5EA',
  chartIncome: '#248A58',
  chartExpense: '#D70015',
  shadow: '0px 4px 16px rgba(22,44,85,0.10)',
};
export const dark: typeof light = {
  canvas: '#09090B',
  dock: '#19191D',
  panel: '#28282E',
  text: '#F5F5F7',
  muted: '#A1A1AA',
  line: '#34343A',
  accent: '#64A8FF',
  link: '#75B2FF',
  positive: '#6DD5A0',
  expense: '#FF6961',
  incomeText: '#6DD5A0',
  warning: '#FFBC65',
  destructive: '#FF827B',
  disabled: '#91919D',
  selected: '#163357',
  ring: '#363640',
  backdrop: '#09090B',
  overlay: '#000000A6',
  teal: '#5DD6DC',
  violet: '#C8A7FF',
  glass: '#202025',
  frost: '#1B3051',
  separator: '#303036',
  chartIncome: '#6DD5A0',
  chartExpense: '#FF6961',
  shadow: '0px 4px 16px rgba(0,0,0,0.24)',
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
const fontFamily = Platform.OS === 'web' ? 'system-ui' : 'System';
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
