import type { TextStyle } from 'react-native';

const light = {
  canvas: '#FFFFFF', ink: '#171532', muted: '#747384', summaryMuted: '#77768C',
  surface: '#F7F7FA', summary: '#F7F7FA', control: '#EDECF5', primary: '#261863',
  eyebrow: '#A03E82', greeting: '#D974BB', balanceLabel: '#D974BB', link: '#7056B2', dock: '#261863',
  homeControl: '#EDECF5', homeAccent: '#7056B2', homeDockSelected: '#D974BB',
  dockSelected: '#D975BB', income: '#7056B2', expense: '#D975BB', grid: '#E8E6F0',
};
const dark: typeof light = {
  canvas: '#14102A', ink: '#FAF6FF', muted: '#A8A3C1', summaryMuted: '#B9B0D4',
  surface: '#221B40', summary: '#251D42', control: '#302653', primary: '#7056B2',
  eyebrow: '#E885CD', greeting: '#E885CD', balanceLabel: '#E885CD', link: '#BBA7F5', dock: '#211347',
  homeControl: '#2B2245', homeAccent: '#8E72D6', homeDockSelected: '#E885CD',
  dockSelected: '#E885CD', income: '#7056B2', expense: '#E885CD', grid: '#393052',
};
const shared = {
  onHero: '#FFFFFF', onHeroMuted: '#D5C9F1', dockIdle: '#B8AFD6',
  incomeAction: '#D974BB', expenseAction: '#7056B2', transferInk: '#261863',
};
export const palettes = { light: { ...light, ...shared }, dark: { ...dark, ...shared } };
export type Palette = typeof palettes.light;
export type Scheme = keyof typeof palettes;

export const contrastCandidate = {
  greeting: '#A03E82', balanceLabel: '#E5A0D5', actionInk: '#171532', summaryMuted: '#69687E',
  muted: '#69687E', expense: '#BA519D',
} as const;

export function violetTreatment(scheme: Scheme, candidate: boolean) {
  const baseline = palettes[scheme];
  const palette = candidate && scheme === 'light' ? {
    ...baseline,
    greeting: contrastCandidate.greeting,
    balanceLabel: contrastCandidate.balanceLabel,
    summaryMuted: contrastCandidate.summaryMuted,
    muted: contrastCandidate.muted,
    expense: contrastCandidate.expense,
  } : baseline;
  return { palette, incomeActionInk: candidate ? contrastCandidate.actionInk : baseline.onHero };
}

export const gradients = {
  hero: { light: ['#362477', '#261863'], dark: ['#362477', '#32216E'] },
  fab: ['#946FE7', '#392170'],
  balanceAction: ['#EFC6EC', '#A4448B'],
  transfer: ['#E6D9FD', '#AD91E1'],
} as const;

export const space = { tight: 4, small: 8, control: 12, pair: 16, content: 20, gutter: 26 };
export const radii = { control: 10, summary: 15, panel: 20 };
export { minimumTarget } from '../../design/soft-playful/theme';

const regular = 'Lato400';
const bold = 'Lato700';
const black = 'Lato900';
const money = { fontVariant: ['tabular-nums'] } satisfies TextStyle;
export const type = {
  greeting: { fontFamily: bold, fontSize: 23 },
  welcome: { fontFamily: bold, fontSize: 31 },
  page: { fontFamily: bold, fontSize: 28 },
  section: { fontFamily: black, fontSize: 20 },
  hero: { fontFamily: bold, fontSize: 29, ...money },
  entry: { fontFamily: bold, fontSize: 37, ...money },
  metric: { fontFamily: black, fontSize: 17, ...money },
  compactMetric: { fontSize: 15 },
  amount: { fontFamily: bold, fontSize: 15, ...money },
  body: { fontFamily: regular, fontSize: 14 },
  action: { fontFamily: bold, fontSize: 15 },
  label: { fontFamily: bold, fontSize: 13 },
  smallLabel: { fontFamily: bold, fontSize: 12 },
  caption: { fontFamily: regular, fontSize: 12 },
  axis: { fontFamily: regular, fontSize: 10 },
  dock: { fontFamily: regular, fontSize: 11 },
  dockActive: { fontFamily: bold, fontSize: 11 },
} satisfies Record<string, TextStyle>;
