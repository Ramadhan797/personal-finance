import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react';
import { Appearance, Platform, TextInput, useColorScheme, type TextInputProps } from 'react-native';
import { DarkTheme, DefaultTheme, ThemeProvider as NavigationTheme } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { dark, light, tokens } from './theme';
import { readPreference, writePreference } from './preference';

type Preference = 'system' | 'light' | 'dark';
function initial(): Preference {
  try {
    const saved = readPreference();
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    /* Penyimpanan browser bisa dinonaktifkan. */
  }
  return 'system';
}
const Context = createContext<{
  preference: Preference;
  scheme: 'light' | 'dark';
  select: (next: Preference) => void;
  failed: boolean;
} | null>(null);

export function useAppearance() {
  const value = useContext(Context);
  if (!value) throw new Error('Tema belum tersedia.');
  return value;
}
export function ThemedInput(props: TextInputProps) {
  return <TextInput keyboardAppearance={useAppearance().scheme} {...props} />;
}
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState(initial);
  const [failed, setFailed] = useState(false);
  const system = useColorScheme();
  const scheme = preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;
  const palette = scheme === 'dark' ? dark : light;
  useLayoutEffect(() => {
    if (Platform.OS === 'ios')
      Appearance.setColorScheme(preference === 'system' ? 'auto' : preference);
    if (Platform.OS === 'web') {
      const style = document.documentElement.style;
      style.colorScheme = scheme;
      for (const key of tokens) style.setProperty('--finance-' + key, palette[key]);
    }
  }, [preference, scheme, palette]);
  function select(next: Preference) {
    setPreference(next);
    try {
      writePreference(next);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  const nav = scheme === 'dark' ? DarkTheme : DefaultTheme;
  return (
    <Context.Provider value={{ preference, scheme, select, failed }}>
      <NavigationTheme
        value={{
          ...nav,
          colors: {
            ...nav.colors,
            background: palette.canvas,
            card: palette.dock,
            text: palette.text,
            primary: palette.accent,
          },
        }}
      >
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        {children}
      </NavigationTheme>
    </Context.Provider>
  );
}
