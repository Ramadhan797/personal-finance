import type { Entry } from '../types/finance';

// Fallback web untuk pemeriksaan tampilan. Metro memilih ledger.native.ts pada iOS.
export async function readEntries(): Promise<Entry[]> {
  return [];
}
