import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme, useWindowDimensions } from 'react-native';

import { colors, modeColors, type ColorScheme, type ModeColors, type SessionMode, type ThemeColors } from './colors';
import { radii, spacing, tabletBreakpoint } from './layout';
import { typography } from './typography';

export interface Theme {
  scheme: ColorScheme;
  colors: ThemeColors;
  typography: typeof typography;
  spacing: typeof spacing;
  radii: typeof radii;
  isTablet: boolean;
  /** Accent colors for Practice (blue) or Game-Day (navy + orange) screens. */
  mode: (m: SessionMode) => ModeColors;
}

const ThemeContext = createContext<Theme | null>(null);

/** Light and dark follow the device setting. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const scheme: ColorScheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const { width } = useWindowDimensions();
  const isTablet = width >= tabletBreakpoint;

  const theme = useMemo<Theme>(
    () => ({
      scheme,
      colors: colors[scheme],
      typography,
      spacing,
      radii,
      isTablet,
      mode: (m) => modeColors[m][scheme],
    }),
    [scheme, isTablet],
  );

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme must be used inside <ThemeProvider>');
  return theme;
}
