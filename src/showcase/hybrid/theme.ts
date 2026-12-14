import type { TextStyle } from 'react-native';
import { fonts, glass, space, type } from '../../design/theme';

const light = {
  canvas: '#F2F5F2',
  surface: '#FFFFFF',
  ink: '#142C28',
  muted: '#526761',
  line: '#DDE6E0',
  brand: '#16463C',
  income: '#24644C',
  incomeWash: '#DDF0E3',
  expense: '#8A4431',
  expenseWash: '#F8E9E1',
  walletWash: '#EAF0E3',
  bar: '#AACABE',
  barActive: '#22604F',
  dockFill: '#FFFFFF',
  dockTint: '#F4FAF3B3',
  activeDock: '#E0F0D8',
  dockShadow: '0px 4px 20px rgba(16, 48, 38, 0.10)',
  heroStart: '#102D27',
  heroEnd: '#205B49',
};

const midnight: typeof light = {
  canvas: '#0C1518',
  surface: '#142226',
  ink: '#F4F8F5',
  muted: '#A6BBB5',
  line: '#304347',
  brand: '#D9F89B',
  income: '#A7E4B8',
  incomeWash: '#203D32',
  expense: '#F6BCA8',
  expenseWash: '#422C2A',
  walletWash: '#2B3A33',
  bar: '#547E71',
  barActive: '#D9F89B',
  dockFill: '#1B292C',
  dockTint: '#19272AB3',
  activeDock: '#2C4437',
  dockShadow: '0px 4px 20px rgba(0, 0, 0, 0.28)',
  heroStart: '#122D2A',
  heroEnd: '#205444',
};

export const palettes = { light, dark: midnight };
export type Palette = typeof light;

export const hero = {
  text: '#F6FBF7',
  muted: '#C0D9CE',
  accent: '#D9F89B',
  accentInk: '#18362C',
  tint: '#D9F89B1F',
  motif: '#D9F89B',
};

export const layout = {
  ...space,
  gutter: 20,
  section: 16,
  maxWidth: 520,
  heroRadius: 28,
  surfaceRadius: glass.radius.card,
  circle: glass.radius.button,
  target: glass.target,
};

export const textStyles = {
  brand: { ...fonts.heading, fontSize: 21, letterSpacing: -0.8 },
  title: { ...type.page, fontSize: 34, letterSpacing: -1.5 },
  section: { ...type.section, fontWeight: '700', letterSpacing: -0.45 },
  label: { ...fonts.bold, fontSize: 13 },
  body: { ...fonts.bold, fontSize: 15 },
  caption: { ...type.secondary, fontSize: 12 },
  amount: { ...type.money, fontSize: 15, letterSpacing: -0.2 },
  metric: { ...type.money, fontSize: 17, letterSpacing: -0.35 },
  balance: { ...type.hero, fontSize: 39, letterSpacing: -1.55 },
  currency: { ...type.hero, fontSize: 25, letterSpacing: -0.7 },
  chartValue: { ...type.money, fontSize: 21, letterSpacing: -0.5 },
  dock: { ...type.nav, fontSize: 12, fontWeight: '600' },
} satisfies Record<string, TextStyle>;
