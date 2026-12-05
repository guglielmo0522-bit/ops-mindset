import { addDays, daysBetween, fromLocalDate, isLocalDate, toLocalDate } from '@/utils/dates';

describe('local dates', () => {
  it('formats and parses round-trip', () => {
    expect(toLocalDate(new Date(2026, 0, 9))).toBe('2026-01-09');
    expect(toLocalDate(fromLocalDate('2026-02-28'))).toBe('2026-02-28');
  });

  it('adds days across month, year and leap boundaries', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('counts days across daylight-saving changes', () => {
    expect(daysBetween('2026-03-07', '2026-03-09')).toBe(2);
    expect(daysBetween('2026-11-01', '2026-10-31')).toBe(-1);
  });

  it('validates date strings', () => {
    expect(isLocalDate('2026-12-05')).toBe(true);
    expect(isLocalDate('2026-02-30')).toBe(false);
    expect(isLocalDate('12/05/2026')).toBe(false);
  });
});
