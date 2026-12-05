/** 4-point spacing scale. */
export const spacing = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

export const radii = { sm: 6, md: 10, lg: 16, pill: 999 } as const;

/** Minimum touch target (Apple HIG 44pt, Material 48dp). */
export const minTouchTarget = 48;

/** Width at which tablet layouts (list + detail side by side) turn on. */
export const tabletBreakpoint = 768;

/** Readable content width on large screens. */
export const maxContentWidth = 720;
