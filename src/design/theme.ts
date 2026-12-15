export const colors = {
  canvas: '#141326',
  panel: '#262450',
  text: '#FFFFFF',
  gold: '#E3B53C',
  amber: '#E3823C',
  coral: '#E84040',
  teal: '#00C2CB',
  violet: '#A858EE',
  muted: '#C3C1D6',
  line: '#48445F',
  dock: '#201F36',
  positive: '#85DBBC',
  ring: '#373553',
  backdrop: '#0C0B18',
} as const;
export const accents = [colors.gold, colors.teal, colors.violet] as const;
export const fonts = { body: 'DMSans', bold: 'DMSansBold', heading: 'SyneBold' };

export const glass = {
  spacing: { edge: 14, inset: 9, label: 4 },
  radius: { surface: 26, button: 18 },
  elevation: '0px 6px 16px rgba(0,0,0,0.34)',
  appearance: {
    fill: colors.dock,
    line: colors.line,
    tint: 'rgba(32,31,54,0.87)',
    pressed: '#373553',
    scheme: 'dark',
    effect: 'regular',
  },
  target: 44,
} as const;
