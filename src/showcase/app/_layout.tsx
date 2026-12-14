import { Stack } from 'expo-router';
import { ShowcaseTheme } from '../appearance';

export const unstable_settings = { initialRouteName: '(comparison)' };

export default function Layout() {
  return (
    <ShowcaseTheme>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(comparison)" />
        <Stack.Screen name="hybrid-premium" options={{ title: 'Financuy — Hybrid Premium Fintech' }} />
      </Stack>
    </ShowcaseTheme>
  );
}
