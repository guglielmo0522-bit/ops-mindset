import { palette } from './palette';

export type ColorScheme = 'light' | 'dark';

/** Semantic colors. Screens should only use these names. */
export interface ThemeColors {
  background: string; // Page background
  surface: string; // Cards, sheets, inputs
  text: string; // Main text
  textSecondary: string; // Supporting text
  textMuted: string; // Labels, helper text, captions
  border: string; // Dividers and input borders
  icon: string; // Default icon color
  iconInactive: string; // Inactive tab icons
  primary: string; // Brand orange actions
  onPrimary: string; // Text/icons on primary (navy, 7.6:1)
  secondary: string; // Brand blue actions
  onSecondary: string; // Text on secondary (white, 4.5:1 — bold or large text only)
  link: string;
  success: string;
  error: string;
  warning: string;
  /** Light list rows on the navy background (navy text), as in the OPS screen preview. */
  row: string;
  onRow: string;
  onRowSecondary: string;
}

export const colors: Record<ColorScheme, ThemeColors> = {
  light: {
    background: palette.offWhite,
    surface: palette.white,
    text: palette.black,
    textSecondary: palette.charcoal,
    textMuted: palette.slateText,
    border: palette.borderLight,
    icon: palette.navy,
    iconInactive: palette.slate,
    primary: palette.orange,
    onPrimary: palette.navy,
    secondary: palette.blue,
    onSecondary: palette.white,
    link: palette.blueText,
    success: palette.success,
    error: palette.error,
    warning: palette.orange,
    row: palette.white,
    onRow: palette.navy,
    onRowSecondary: palette.slateText,
  },
  dark: {
    background: palette.navy,
    surface: palette.cardNavy,
    text: palette.white,
    textSecondary: palette.textOnDarkSecondary,
    textMuted: palette.slate,
    border: palette.cardBorder,
    icon: palette.white,
    iconInactive: palette.slate,
    primary: palette.orange,
    onPrimary: palette.navy,
    secondary: palette.blue,
    onSecondary: palette.white,
    link: '#7FA6DA', // Lighter blue so links stay readable on navy (7.1:1)
    success: '#4CC27E', // Lighter green for readability on navy (7.9:1)
    error: '#EF6B6B', // Lighter red for readability on navy (5.9:1)
    warning: palette.orange,
    row: palette.rowLight,
    onRow: palette.navy,
    onRowSecondary: palette.slateText,
  },
};

/**
 * Brand gradients and shadows, drawn natively by React Native (backgroundImage / boxShadow).
 * Navy-to-blue for depth; orange only as an accent, never behind body text.
 */
export const gradients = {
  page: `linear-gradient(180deg, #14223D 0%, ${palette.navy} 40%, #0A1120 100%)`,
  hero: `linear-gradient(135deg, #2B4C7E 0%, ${palette.navyGlow} 45%, ${palette.navy} 100%)`,
  practice: `linear-gradient(135deg, ${palette.blue} 0%, #2C5A94 100%)`,
  game: `linear-gradient(135deg, #22304F 0%, ${palette.navy} 100%)`,
  card: `linear-gradient(160deg, #1B2943 0%, ${palette.cardNavy} 100%)`,
} as const;

export const shadows = {
  card: '0px 6px 18px rgba(0, 0, 0, 0.35)',
  glow: '0px 6px 20px rgba(247, 144, 30, 0.35)',
} as const;

/** Training session modes from Chapter 7. */
export type SessionMode = 'practice' | 'game';

export interface ModeColors {
  accent: string; // Highlights, progress, chips
  onAccent: string; // Text on accent
  headerBackground: string; // Mode header band
  onHeader: string; // Text on the header band
}

/**
 * Practice = Brand Blue accents (active, learning).
 * Game-Day = Navy with Brand Orange accents (calm, focused, trusting), in both light and dark mode.
 */
export const modeColors: Record<SessionMode, Record<ColorScheme, ModeColors>> = {
  practice: {
    light: { accent: palette.blue, onAccent: palette.white, headerBackground: palette.blue, onHeader: palette.white },
    dark: { accent: palette.blue, onAccent: palette.white, headerBackground: palette.blue, onHeader: palette.white },
  },
  game: {
    light: { accent: palette.orange, onAccent: palette.navy, headerBackground: palette.navy, onHeader: palette.white },
    dark: { accent: palette.orange, onAccent: palette.navy, headerBackground: palette.deepNavy, onHeader: palette.white },
  },
};
