import type { ReactNode } from 'react';
import { Stack } from 'expo-router';
import { ThemeProvider } from '../design/ThemeProvider';
import { PinGate } from '../state/PinGate';
import { LedgerProvider } from '../state/LedgerProvider';
import { colors } from '@/design/theme';

// Simpan posisi navigasi saat gerbang melepas buku dan layar keuangan.
function protectedLayout({ children }: { children: ReactNode }) {
  return (
    <PinGate>
      <LedgerProvider>{children}</LedgerProvider>
    </PinGate>
  );
}

export default function Layout() {
  return (
    <ThemeProvider>
      <Stack
        layout={protectedLayout}
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.backdrop },
        }}
      />
    </ThemeProvider>
  );
}
