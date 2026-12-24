import { activeInLast, currentStreak, longestStreak, mindsetAccuracy, recentDays, streakLabel } from '@/utils/progress';

const today = '2026-12-24';

describe('currentStreak', () => {
  it('counts back from today', () => {
    expect(currentStreak(['2026-12-22', '2026-12-23', '2026-12-24'], today)).toBe(3);
  });
  it('keeps yesterday’s streak alive until today is over', () => {
    expect(currentStreak(['2026-12-22', '2026-12-23'], today)).toBe(2);
  });
  it('bridges one rest day in seven, without counting it', () => {
    expect(currentStreak(['2026-12-21', '2026-12-22', '2026-12-24'], today)).toBe(3); // 23rd was a rest day
    expect(currentStreak(['2026-12-22'], today)).toBe(1); // Rested yesterday, today not over yet
  });
  it('breaks on two missed days, or a second rest day within a week', () => {
    expect(currentStreak(['2026-12-20', '2026-12-24'], today)).toBe(1);
    expect(currentStreak(['2026-12-20', '2026-12-21'], today)).toBe(0);
    expect(currentStreak(['2026-12-19', '2026-12-21', '2026-12-23', '2026-12-24'], today)).toBe(3);
    expect(currentStreak([], today)).toBe(0);
  });
  it('allows another rest day a week later', () => {
    const all = Array.from({ length: 17 }, (_, i) => `2026-12-${String(8 + i).padStart(2, '0')}`); // 8th–24th
    // Rests on the 17th and the 10th (7 days apart): 15 active days count
    expect(currentStreak(all.filter((d) => d !== '2026-12-17' && d !== '2026-12-10'), today)).toBe(15);
    // Rests on the 17th and the 12th (5 days apart): the second one breaks it
    expect(currentStreak(all.filter((d) => d !== '2026-12-17' && d !== '2026-12-12'), today)).toBe(11);
  });
  it('crosses month and year boundaries', () => {
    expect(currentStreak(['2025-12-31', '2026-01-01'], '2026-01-01')).toBe(2);
  });
});

describe('longestStreak', () => {
  it('finds the best run, ignoring duplicates and order', () => {
    expect(longestStreak(['2026-12-01', '2026-12-03', '2026-12-02', '2026-12-02', '2026-12-10', '2026-12-11'])).toBe(3);
    expect(longestStreak([])).toBe(0);
    expect(longestStreak(['2026-12-01'], 4)).toBe(4);
  });
});

describe('activity windows', () => {
  it('counts active days in the last week', () => {
    expect(activeInLast(['2026-12-24', '2026-12-18', '2026-12-17'], today, 7)).toBe(2);
  });
  it('lists recent days oldest first', () => {
    expect(recentDays(['2026-12-23'], today, 3)).toEqual([
      { date: '2026-12-22', active: false },
      { date: '2026-12-23', active: true },
      { date: '2026-12-24', active: false },
    ]);
  });
});

describe('mindsetAccuracy and streakLabel', () => {
  it('computes a whole percent', () => {
    expect(mindsetAccuracy({ mindsetChecks: 3, mindsetCorrect: 2 })).toBe(67);
    expect(mindsetAccuracy({ mindsetChecks: 0, mindsetCorrect: 0 })).toBeNull();
    expect(mindsetAccuracy(null)).toBeNull();
  });
  it('labels the streak', () => {
    expect(streakLabel(0)).toBe('');
    expect(streakLabel(1)).toBe('Day 1 of your streak');
    expect(streakLabel(5)).toBe('5-day streak');
  });
});
