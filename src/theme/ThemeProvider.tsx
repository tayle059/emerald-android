import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
// If generatedTokens exists (after running tokens:sync), prefer it
let generated: any = null;
try {
  // @ts-ignore
  generated = require('./generatedTokens');
} catch {}

export type Tokens = {
  color: {
    primary: string;
    primary200: string;
    surface: string;
    text: string;
    textDim: string;
    card: string;
    chip: string;
    accent: string;
  };
  radii: { xs: number; sm: number; md: number; lg: number; xl: number };
  spacing: { xs: number; sm: number; md: number; lg: number; xl: number; xxl: number };
  motion: { fast: number; base: number; slow: number };
  type: { xs: number; sm: number; md: number; lg: number; xl: number; xxl: number };
};

const base: Omit<Tokens, 'color'> = generated?.base ?? {
  radii: { xs: 8, sm: 12, md: 16, lg: 24, xl: 32 },
  spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 },
  motion: { fast: 150, base: 220, slow: 300 },
};

const baseType = { xs: 12, sm: 14, md: 16, lg: 20, xl: 28, xxl: 32 };

const darkColors = generated?.colors?.dark ?? {
  primary: '#1B2250',
  primary200: '#6282E3',
  surface: '#0F1226',
  text: '#FFFFFF',
  textDim: '#D5D9FF',
  card: '#14183A',
  chip: '#1C234F',
  accent: '#86E3CE'
};

// Light theme reimagined in a light-aqua palette with darker aqua accents
const lightColors = generated?.colors?.light ?? {
  primary: '#86E3CE',      // light aqua primary fill
  primary200: '#3CB8A9',   // darker aqua for emphasis
  surface: '#EAFBF7',      // very light aqua surface
  text: '#0E2A28',         // deep teal text for contrast
  textDim: '#3F6E69',      // muted teal
  card: '#F5FFFC',         // near-white with aqua tint
  chip: '#D7F4EF',         // pale aqua chip/background
  accent: '#2CD4BF'        // saturated aqua accent
};

export type ThemeMode = 'system' | 'light' | 'dark';
const MODE_KEY = 'emerald:themeMode';

const ThemeContext = createContext<Tokens>({ color: darkColors, ...base, type: baseType });
const ModeContext = createContext<{ mode: ThemeMode; setMode: (m: ThemeMode) => void }>({ mode: 'dark', setMode: () => {} });

export const ThemeProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const system = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('dark');

  useEffect(() => {
    (async () => {
      try { const saved = await AsyncStorage.getItem(MODE_KEY) as ThemeMode | null; if (saved) setMode(saved); } catch {}
    })();
  }, []);

  const colors = useMemo(() => {
    const m = mode === 'system' ? (system ?? 'dark') : mode;
    return m === 'light' ? lightColors : darkColors;
  }, [mode, system]);

  const value = useMemo<Tokens>(() => ({ color: colors, ...base, type: baseType }), [colors]);
  const modeValue = useMemo(() => ({ mode, setMode: async (m: ThemeMode) => { setMode(m); try { await AsyncStorage.setItem(MODE_KEY, m); } catch {} } }), [mode]);

  return (
    <ModeContext.Provider value={modeValue}>
      <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
    </ModeContext.Provider>
  );
};

export const useTokens = () => useContext(ThemeContext);
export const useThemeMode = () => useContext(ModeContext);
