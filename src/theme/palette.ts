/**
 * OPS brand palette, matching optimalperformancesolutions.com.
 * Source: docs/OPS-Mindset-Development-Plan.pdf, section 3.
 * Use semantic colors from `useTheme()` in screens; use the palette only inside the theme.
 */
export const palette = {
  orange: '#F7901E', // Brand primary: main buttons, active tab, streaks, key icons
  blue: '#4378BC', // Brand secondary: secondary buttons, links, selected, charts, Practice accent
  navy: '#0F172A', // Text on orange, headers, dark background, Game-Day screens
  deepNavy: '#011627', // Dark-mode cards and elevated surfaces
  blueText: '#3D70B0', // Slightly darker brand blue for small link text on light backgrounds (4.9:1)
  slate: '#8893A8', // Inactive icons, dividers; labels on dark backgrounds
  slateText: '#5B6478', // Darker slate for helper text on light backgrounds (5.7:1 on off-white)
  charcoal: '#2F2927', // Secondary text in light mode
  black: '#000000',
  white: '#FFFFFF',
  offWhite: '#FAFAFA',
  // Plan suggested #2E9E5B / #D64545; darkened so text and white-on-fill pass WCAG AA (4.5:1)
  success: '#1F7A44', // 5.4:1 on white
  error: '#C13838', // 5.4:1 on white
  // Neutral borders derived from the palette
  borderLight: '#E3E6EC',
  borderDark: '#1E293B',
  // Dark "game day" look (decided 2026-12-07): raised navy cards and light list rows on navy
  cardNavy: '#17233A',
  cardBorder: '#283754',
  rowLight: '#EEF2F8',
  navyGlow: '#1D3458',
  textOnDarkSecondary: '#CBD2DE',
} as const;

export type PaletteColor = keyof typeof palette;
