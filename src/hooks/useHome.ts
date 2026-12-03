import { useEffect, useState } from 'react';
import { readEntries } from '@/repositories/ledger';
import type { HomeState } from '@/state/home';
import type { Entry } from '@/types/finance';

export function useHome() {
  const [state, setState] = useState<HomeState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    async function load() {
      try {
        const entries = __DEV__
          ? (await import('../dev/homeFixture')).homeFixture
          : await readEntries();
        if (current) setState({ status: 'ready', entries, demo: __DEV__ });
      } catch {
        if (current) setState({ status: 'error' });
      }
    }
    void load();
    return () => {
      current = false;
    };
  }, [attempt]);
  function addPreview(entry: Entry) {
    setState((old) =>
      old.status === 'ready' && old.demo ? { ...old, entries: [entry, ...old.entries] } : old,
    );
  }
  return {
    state,
    addPreview,
    retry() {
      setState({ status: 'loading' });
      setAttempt((n) => n + 1);
    },
  };
}
