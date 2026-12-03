import { useState, useEffect, useMemo, useCallback, type ReactNode } from 'react';
import { Text, View, Pressable } from 'react-native';
import { loadBook, commit } from '../repositories/ledger';
import { applyCommand } from '../domain/commands';
import { overview } from '../domain/summary';
import type { Book, Command } from '../types/finance';
import { LedgerContext } from '../hooks/useHome';
import { WalletForm } from '../screens/WalletForm';
import { ui } from '../components/controls';

const demo = __DEV__ && process.env.EXPO_PUBLIC_MODE_DEMO === '1';
export function LedgerProvider({ children }: { children: ReactNode }) {
  const [book, setBook] = useState<Book | null>(null),
    [error, setError] = useState(false),
    [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    const load = demo ? import('../dev/demoBook').then((m) => m.demoBook()) : loadBook();
    load
      .then((b) => {
        overview(b);
        if (active) setBook(b);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  const summary = useMemo(() => (book ? overview(book) : null), [book]);
  const save = useCallback(
    async (command: Command) => {
      if (!book) return;
      try {
        const updated = demo
          ? applyCommand(book, command, book.revision)
          : await commit(command, book.revision);
        setBook(updated);
      } catch (e) {
        if (!demo) setBook(await loadBook());
        throw e;
      }
    },
    [book],
  );
  if (!book || !summary)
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
  return (
    <LedgerContext.Provider value={{ book, summary, demo, save }}>
      {book.onboarded ? children : <WalletForm first />}
    </LedgerContext.Provider>
  );
}
