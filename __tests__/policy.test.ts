import { ageBandFor, ageFromBirthDate } from '@/constants/policy';

describe('ageFromBirthDate', () => {
  const today = new Date(2026, 11, 5); // 5 Dec 2026

  it('counts a birthday earlier this year', () => {
    expect(ageFromBirthDate('2013-11-20', today)).toBe(13);
  });

  it('turns 13 exactly on the birthday', () => {
    expect(ageFromBirthDate('2013-12-05', today)).toBe(13);
  });

  it('is still 12 the day before the 13th birthday', () => {
    expect(ageFromBirthDate('2013-12-06', today)).toBe(12);
  });

  it('turns 18 on the birthday', () => {
    expect(ageFromBirthDate('2008-12-05', today)).toBe(18);
    expect(ageFromBirthDate('2008-12-06', today)).toBe(17);
  });

  it('treats a 29 February birthday as reached on 1 March in non-leap years', () => {
    expect(ageFromBirthDate('2012-02-29', new Date(2025, 1, 28))).toBe(12);
    expect(ageFromBirthDate('2012-02-29', new Date(2025, 2, 1))).toBe(13);
    expect(ageFromBirthDate('2012-02-29', new Date(2028, 1, 29))).toBe(16);
  });
});

describe('ageBandFor', () => {
  it.each([
    [6, 'child'],
    [12, 'child'],
    [13, 'teen'],
    [17, 'teen'],
    [18, 'adult'],
    [40, 'adult'],
  ] as const)('%i → %s', (age, band) => {
    expect(ageBandFor(age)).toBe(band);
  });
});
