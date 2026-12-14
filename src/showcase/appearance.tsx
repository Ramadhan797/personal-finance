import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react';
import { Appearance, Platform, useColorScheme } from 'react-native';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { dark, light, tokens } from '../design/theme';
import './web-styles';

type Scheme = 'light' | 'dark';
type ThemeValue = { scheme: Scheme; select: (scheme: Scheme) => void };
const Theme = createContext<ThemeValue | null>(null);

export function useShowcaseTheme() {
  const theme = useContext(Theme);
  if (!theme) throw new Error('Tema showcase belum tersedia.');
  return theme;
}

export function ShowcaseTheme({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [choice, select] = useState<Scheme>();
  const scheme = choice ?? (system === 'dark' ? 'dark' : 'light');
  const palette = scheme === 'dark' ? dark : light;
  useLayoutEffect(() => {
    if (Platform.OS === 'ios') Appearance.setColorScheme(choice ?? 'auto');
    if (Platform.OS === 'web') {
      const styles = document.documentElement.style;
      styles.colorScheme = scheme;
      for (const key of tokens) styles.setProperty('--finance-' + key, palette[key]);
    }
  }, [choice, palette, scheme]);
  const nav = scheme === 'dark' ? DarkTheme : DefaultTheme;
  return (
    <Theme.Provider value={{ scheme, select }}>
      <ThemeProvider value={{ ...nav, colors: { ...nav.colors, background: palette.canvas } }}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        {children}
      </ThemeProvider>
    </Theme.Provider>
  );
}
