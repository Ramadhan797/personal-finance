import { useState, useRef, useEffect, useCallback, type ReactNode } from 'react';
import { router } from 'expo-router';
import { AppState, Text, View, Pressable } from 'react-native';
import { loadBook, commit } from '../repositories/ledger';
import { applyCommand } from '../domain/commands';
import { overview } from '../domain/summary';
import type { Book, Command } from '../types/finance';
import { LedgerContext, type Confirmation } from '../hooks/useHome';
import { RestoreBusy } from '../repositories/restoreLock';
import { Restore } from '../screens/Restore';
import { WalletForm } from '../screens/WalletForm';
import { ui } from '../components/controls';

import { useJakartaDay } from '../hooks/useJakartaDay';
import { newAlerts } from '../domain/budgets';

import { hasDue } from '../domain/recurrence';
import { dateKey } from '../utils/jakarta';
const demo = __DEV__ && process.env.EXPO_PUBLIC_MODE_DEMO === '1';
function snapshot(book: Book) {
  return { book, summary: overview(book) };
}
export function LedgerProvider({ children }: { children: ReactNode }) {
  const today = useJakartaDay();
  const [activation, setActivation] = useState(0);
  const processed = useRef('');
  const [destination, setDestination] = useState<Book | null>(null);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') setActivation((n) => n + 1);
    });
    return () => sub.remove();
  }, []);
  const [currentBook, setSnapshot] = useState<ReturnType<typeof snapshot> | null>(null),
    [error, setError] = useState(false),
    [attempt, setAttempt] = useState(0);
  const book = currentBook?.book,
    summary = currentBook?.summary;
  useEffect(() => {
    let active = true;
    const load = demo ? import('../dev/demoBook').then((m) => m.demoBook()) : loadBook();
    load
      .then((b) => {
        if (!active) return;
        const next = snapshot(b);
        setSnapshot((current) => (current && current.book.revision >= b.revision ? current : next));
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [attempt, activation]);
  const save = useCallback(
    async (command: Command, confirmation?: Confirmation) => {
      if (confirmation?.signal.aborted) throw new Error('Sesi telah berakhir.');
      if (!book) throw new Error('Buku belum dibuka.');
      const revision = confirmation?.revision ?? book.revision;
      try {
        const updated = demo
          ? applyCommand(book, command, revision)
          : await commit(command, revision, confirmation?.signal);
        const next = snapshot(updated);
        setSnapshot((current) =>
          current && current.book.revision > updated.revision ? current : next,
        );
      } catch (e) {
        if (!demo && !confirmation?.signal.aborted) setSnapshot(snapshot(await loadBook()));
        throw e;
      }
    },
    [book],
  );
  // Periksa transaksi bertanggal mendatang saat buku dibuka atau hari WIB berganti.
  useEffect(() => {
    if (
      destination ||
      !book ||
      AppState.currentState === 'background' ||
      AppState.currentState === 'inactive'
    )
      return;
    const tick = JSON.stringify([
      activation,
      today,
      attempt,
      book.schedules.map((s) => [s.id, s.updated_at]),
    ]);
    const due = processed.current !== tick && hasDue(book, dateKey(today));
    if (!due && !newAlerts(book, today).length) return;
    if (due) processed.current = tick;
    let active = true;
    const cmd = { type: due ? 'schedule-run' : 'budget-alerts' } as const;
    const sync = demo
      ? Promise.resolve(applyCommand(book, cmd, book.revision))
      : commit(cmd, book.revision);
    sync
      .then((updated) => {
        if (!active) return;
        const next = snapshot(updated);
        setSnapshot((current) =>
          current && current.book.revision > updated.revision ? current : next,
        );
      })
      .catch(async (error) => {
        if (!active || demo || error instanceof RestoreBusy) return;
        try {
          const latest = await loadBook();
          if (active && latest.revision !== book.revision) {
            processed.current = '';
            setSnapshot(snapshot(latest));
          } else if (active) setError(true);
        } catch {
          if (active) setError(true);
        }
      });
    return () => {
      active = false;
    };
  }, [book, today, activation, attempt, destination]);
  if (!book || !summary || error)
    return (
      <View style={ui.center}>
        <Text style={ui.text}>
          {error ? 'Buku keuangan belum dapat dibuka.' : 'Membuka buku keuangan…'}
        </Text>
        {error && (
          <Pressable
            onPress={() => {
              setError(false);
              setAttempt((n) => n + 1);
            }}
          >
            <Text style={ui.text}>Coba lagi</Text>
          </Pressable>
        )}
      </View>
    );
  if (destination)
    return (
      <Restore
        destination={destination}
        finish={(restored) => {
          if (restored) {
            router.dismissTo('/');
            setSnapshot(snapshot(restored));
            processed.current = '';
          }
          setDestination(null);
          setActivation((n) => n + 1);
        }}
      />
    );
  return (
    <LedgerContext.Provider
      value={{
        book,
        today,
        summary,
        demo,
        save,
        beginRestore: () => {
          if (!demo) setDestination(book);
        },
      }}
    >
      {book.onboarded ? children : <WalletForm first />}
    </LedgerContext.Provider>
  );
}
