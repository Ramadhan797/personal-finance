import type { Entry } from '../types/finance';
export type HomeState =
  | { status: 'loading' | 'error' }
  | { status: 'ready'; entries: Entry[]; demo: boolean };
