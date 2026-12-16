import type { ReactNode } from 'react';

export type Surface = 'lavender' | 'peach';

// The review build supplies its artwork outside this checkout.
export const cardSurface: (variant: Surface) => ReactNode = () => null;

export const calendarArtwork: () => ReactNode = () => null;
