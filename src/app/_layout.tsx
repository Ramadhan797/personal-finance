import type { ReactNode } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { Syne_700Bold } from '@expo-google-fonts/syne/700Bold';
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
  const [loaded, error] = useFonts({
    DMSans: DMSans_400Regular,
    DMSansBold: DMSans_700Bold,
    SyneBold: Syne_700Bold,
  });
  if (!loaded && !error) return null;
  return (
    <>
      <StatusBar style="light" />
      <Stack
        layout={protectedLayout}
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.backdrop },
        }}
      />
    </>
  );
}
