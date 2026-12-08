import { colors, contrastRatio, modeColors, palette } from '@/theme';

const AA = 4.5; // Normal text
const AA_LARGE = 3; // Bold text ≥ 14pt or text ≥ 18pt, and UI components

describe('brand contrast (WCAG AA)', () => {
  it('navy text on orange buttons', () => {
    expect(contrastRatio(palette.navy, palette.orange)).toBeGreaterThanOrEqual(7);
  });

  it('white on brand blue meets AA (buttons and bold text only)', () => {
    expect(contrastRatio(palette.white, palette.blue)).toBeGreaterThanOrEqual(AA);
  });

  it.each(['light', 'dark'] as const)('%s theme text colors are readable on background and surface', (scheme) => {
    const c = colors[scheme];
    for (const fg of [c.text, c.textSecondary, c.textMuted, c.link, c.success, c.error]) {
      expect(contrastRatio(fg, c.background)).toBeGreaterThanOrEqual(AA);
      expect(contrastRatio(fg, c.surface)).toBeGreaterThanOrEqual(AA);
    }
    expect(contrastRatio(c.onPrimary, c.primary)).toBeGreaterThanOrEqual(AA);
    expect(contrastRatio(c.onSecondary, c.secondary)).toBeGreaterThanOrEqual(AA);
  });

  it.each(['light', 'dark'] as const)('%s theme light list rows keep navy text readable', (scheme) => {
    const c = colors[scheme];
    expect(contrastRatio(c.onRow, c.row)).toBeGreaterThanOrEqual(AA);
    expect(contrastRatio(c.onRowSecondary, c.row)).toBeGreaterThanOrEqual(AA);
  });

  it('orange labels and headings stay readable on the navy page and cards', () => {
    expect(contrastRatio(palette.orange, palette.navy)).toBeGreaterThanOrEqual(AA);
    expect(contrastRatio(palette.orange, palette.cardNavy)).toBeGreaterThanOrEqual(AA);
  });

  it.each(['practice', 'game'] as const)('%s mode header and accents are readable', (mode) => {
    for (const scheme of ['light', 'dark'] as const) {
      const m = modeColors[mode][scheme];
      expect(contrastRatio(m.onHeader, m.headerBackground)).toBeGreaterThanOrEqual(AA);
      expect(contrastRatio(m.onAccent, m.accent)).toBeGreaterThanOrEqual(AA);
    }
  });

  it('slate is only used where 3:1 is enough (icons, dividers) on light backgrounds', () => {
    expect(contrastRatio(palette.slate, palette.offWhite)).toBeLessThan(AA);
    expect(contrastRatio(palette.slate, palette.navy)).toBeGreaterThanOrEqual(AA_LARGE);
  });
});
