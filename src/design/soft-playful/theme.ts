import type { TextStyle } from 'react-native';

const shared = { dock: '#261863', dockSelected: '#F1A0DC', dockIdle: '#BFB4E4', white: '#FFFFFF' };
export const softPalettes = {
  light: {
    ...shared, canvas: '#FCFAFE', ink: '#201A2C', muted: '#6D647C', panel: '#F5F1F9',
    divider: '#E7E0EE', metric: '#FCFAFE', lavender: '#E9D9FC', accent: '#7056B2',
    accentOnTint: '#6541B2', incomeBg: '#E7F1DE', income: '#3B6A36',
    expenseBg: '#F9E6E0', expense: '#A53667', scheduleBg: '#E3EDF8', schedule: '#3566A1',
    donut: ['#8664D4', '#B25898', '#628149', '#756D96'], bar: '#9272C4', barReference: '#E9D9FC', hero: ['#8556B7', '#6541B2'],
    heroReference: ['#A874DE', '#6541B2'], ctaInk: '#FFFFFF',
  },
  dark: {
    ...shared, canvas: '#171532', ink: '#FAF6FF', muted: '#BCB2D0', panel: '#292344',
    divider: '#3D3455', metric: '#221C3D', lavender: '#392953', accent: '#C6A5F4',
    accentOnTint: '#C6A5F4', incomeBg: '#2D4535', income: '#B8E498',
    expenseBg: '#4B303C', expense: '#FFB1D0', scheduleBg: '#2C3C56', schedule: '#B1D0F5',
    donut: ['#8664D4', '#D975BB', '#A8C47C', '#A8A3C1'], bar: '#8D70BE', barReference: '#392953', hero: ['#604197', '#39216E'],
    heroReference: ['#604197', '#39216E'], ctaInk: '#171532',
  },
} as const;

export type SoftPalette = (typeof softPalettes)[keyof typeof softPalettes];

export const space = { hair: 4, small: 8, control: 12, pair: 16, edge: 20, large: 24 } as const;
export const radius = { segment: 14, row: 18, panel: 22, pill: 40 } as const;
const money = { fontVariant: ['tabular-nums'] } satisfies TextStyle;
export const type = {
  hero: { fontFamily: 'Lato900', fontSize: 29, lineHeight: 35, ...money },
  title: { fontFamily: 'Lato900', fontSize: 27, lineHeight: 33 },
  section: { fontFamily: 'Lato900', fontSize: 18, lineHeight: 24 },
  amount: { fontFamily: 'Lato700', fontSize: 14, lineHeight: 20, ...money },
  action: { fontFamily: 'Lato700', fontSize: 12, lineHeight: 16 },
  body: { fontFamily: 'Lato400', fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: 'Lato400', fontSize: 12, lineHeight: 16 },
  nav: { fontFamily: 'Lato400', fontSize: 11, lineHeight: 14 },
  navActive: { fontFamily: 'Lato700', fontSize: 11, lineHeight: 14 },
} satisfies Record<string, TextStyle>;

export const heroContour =
  'M0 28 Q0 5 27 6 Q168 16 322 3 Q350 0 350 29 L350 146 ' +
  'Q350 170 324 170 Q175 162 25 170 Q0 170 0 144Z';
export const fabStops = ['#9872DF', '#392170'] as const;

export const dock = { width: 390, height: 102, fab: 74, overhang: 35, labelCenters: [43, 117, 268, 344] };
export const minimumTarget = 44;
