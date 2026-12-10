import { createContext, useContext } from 'react';
import type { Book, Command } from '../types/finance';
import type { overview } from '../domain/summary';
export interface Confirmation {
  revision: number;
  signal: AbortSignal;
}
export interface LedgerState {
  book: Book;
  today: number;
  summary: ReturnType<typeof overview>;
  demo: boolean;
  beginRestore(): void;
  save(command: Command, confirmation?: Confirmation): Promise<void>;
}
export const LedgerContext = createContext<LedgerState | null>(null);
export function useHome() {
  const ctx = useContext(LedgerContext);
  if (!ctx) throw new Error('Buku belum dibuka.');
  return ctx;
}
