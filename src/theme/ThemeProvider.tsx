import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import type { ViewStyle } from 'react-native';

export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  mode: ThemeMode;
  bg: string;
  text: string;
  muted: string;
  subtext: string;
  accent: string;
  accentContrast: string;
  rating: string;
  glassBg: string;
  glassBorder: string;
  glassShadow: string;
  inset: string;
  featuredOverlay: string;
  sheetBg: string;
  posterShadow: string;
  navBg: string;
  badgeBg: string;
  chipBg: string;
  blob1: string;
  blob2: string;
  blob3: string;
  scrim: string;
  placeholder: string;
  glass: ViewStyle;
}

const glassStyle = (
  bg: string,
  border: string,
  shadow: string,
  inset: string,
): ViewStyle => ({
  backgroundColor: bg,
  borderWidth: 1,
  borderColor: border,
  shadowColor: shadow,
  shadowOpacity: 1,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 8 },
  elevation: 6,
});

const LIGHT: ThemeColors = {
  mode: 'light',
  bg: '#F4F1FF',
  text: '#17122E',
  muted: '#5D5880',
  subtext: '#3B3560',
  accent: '#6B4DF0',
  accentContrast: '#FFFFFF',
  rating: '#9A5200',
  glassBg: 'rgba(255,255,255,0.55)',
  glassBorder: 'rgba(255,255,255,0.85)',
  glassShadow: 'rgba(60,40,140,0.14)',
  inset: 'rgba(255,255,255,0.9)',
  featuredOverlay: 'rgba(255,255,255,0.86)',
  sheetBg: 'rgba(255,255,255,0.8)',
  posterShadow: 'rgba(60,40,140,0.3)',
  navBg: 'rgba(255,255,255,0.62)',
  badgeBg: 'rgba(10,12,30,0.4)',
  chipBg: 'rgba(255,255,255,0.55)',
  blob1: 'rgba(169,155,255,0.67)',
  blob2: 'rgba(255,156,200,0.67)',
  blob3: 'rgba(143,232,245,0.67)',
  scrim: '#F4F1FF',
  placeholder: '#E4DEF6',
  glass: glassStyle(
    'rgba(255,255,255,0.55)',
    'rgba(255,255,255,0.85)',
    'rgba(60,40,140,0.14)',
    'rgba(255,255,255,0.9)',
  ),
};

const DARK: ThemeColors = {
  mode: 'dark',
  bg: '#0B0816',
  text: '#F5F2FF',
  muted: '#A8A2C8',
  subtext: '#D2CDEE',
  accent: '#6B4DF0',
  accentContrast: '#FFFFFF',
  rating: '#FFC857',
  glassBg: 'rgba(255,255,255,0.07)',
  glassBorder: 'rgba(255,255,255,0.14)',
  glassShadow: 'rgba(0,0,0,0.35)',
  inset: 'rgba(255,255,255,0.12)',
  featuredOverlay: 'rgba(22,16,44,0.86)',
  sheetBg: 'rgba(18,12,36,0.84)',
  posterShadow: 'rgba(0,0,0,0.55)',
  navBg: 'rgba(22,16,44,0.72)',
  badgeBg: 'rgba(10,12,30,0.4)',
  chipBg: 'rgba(255,255,255,0.07)',
  blob1: 'rgba(124,92,255,0.47)',
  blob2: 'rgba(255,77,141,0.33)',
  blob3: 'rgba(34,211,238,0.27)',
  scrim: '#0B0816',
  placeholder: '#1B1530',
  glass: glassStyle(
    'rgba(255,255,255,0.07)',
    'rgba(255,255,255,0.14)',
    'rgba(0,0,0,0.35)',
    'rgba(255,255,255,0.12)',
  ),
};

interface ThemeContextValue {
  mode: ThemeMode;
  colors: ThemeColors;
  toggleMode: () => void;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [mode, setMode] = useState<ThemeMode>('light');
  const toggleMode = useCallback(() => {
    setMode(current => (current === 'light' ? 'dark' : 'light'));
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      colors: mode === 'light' ? LIGHT : DARK,
      toggleMode,
      setMode,
    }),
    [mode, toggleMode],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used inside a ThemeProvider');
  }
  return context;
};
