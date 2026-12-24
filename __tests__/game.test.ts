import { athleteCard, celebrationFor, fitnessFor, goalRing, levelFor, LEVELS, streakMilestone, vaultFill } from '@/utils/game';

describe('levelFor', () => {
  it('starts as a Rookie', () => {
    expect(levelFor(0)).toMatchObject({ index: 0, name: 'Rookie', into: 0, toNext: 60, nextName: 'Varsity', progress: 0 });
  });
  it('fills the bar inside a level', () => {
    expect(levelFor(120)).toMatchObject({ name: 'Varsity', into: 60, toNext: 60, progress: 0.5 });
  });
  it('reaches a level exactly at its threshold', () => {
    expect(levelFor(180).name).toBe('All-Star');
  });
  it('tops out at Legend', () => {
    const top = levelFor(99999);
    expect(top).toMatchObject({ name: 'Legend', toNext: null, nextName: null, progress: 1 });
    expect(top.index).toBe(LEVELS.length - 1);
  });
  it('handles bad input', () => {
    expect(levelFor(-5).name).toBe('Rookie');
  });
});

describe('celebrations', () => {
  it('finds the streak milestone crossed', () => {
    expect(streakMilestone(2, 3)).toBe(3);
    expect(streakMilestone(3, 4)).toBeNull();
    expect(streakMilestone(6, 7)).toBe(7);
  });
  it('prefers a level-up over a streak milestone', () => {
    expect(celebrationFor({ before: 55, after: 63 }, { before: 6, after: 7 })).toEqual({ kind: 'level', level: 'Varsity' });
    expect(celebrationFor({ before: 10, after: 13 }, { before: 6, after: 7 })).toEqual({ kind: 'streak', days: 7 });
    expect(celebrationFor({ before: 10, after: 13 }, { before: 7, after: 7 })).toBeNull();
  });
});


describe('visual rules', () => {
  it('closes a goal ring after five days', () => {
    expect(goalRing(0)).toEqual({ progress: 0, lockedIn: false });
    expect(goalRing(3).progress).toBeCloseTo(0.6);
    expect(goalRing(7)).toEqual({ progress: 1, lockedIn: true });
  });
  it('fills the vault toward each milestone', () => {
    expect(vaultFill(0)).toEqual({ level: 1, progress: 0, next: 10 });
    expect(vaultFill(5)).toEqual({ level: 1, progress: 0.5, next: 10 });
    expect(vaultFill(10)).toEqual({ level: 2, progress: 0, next: 25 });
    expect(vaultFill(500)).toEqual({ level: 6, progress: 1, next: null });
  });
  it('rates fitness by consistency', () => {
    expect(fitnessFor(0)).toEqual({ value: 0, label: 'Warming up' });
    expect(fitnessFor(7)).toEqual({ value: 50, label: 'In form' });
    expect(fitnessFor(14)).toEqual({ value: 100, label: 'Peak form' });
  });
  it('rates the Athlete Card from effort, 40 to 99', () => {
    const rookie = athleteCard({ deposits: 0, resetsUsed: 0, hasRefocusPlan: false, mindsetChecks: 0, mindsetCorrect: 0, reflections: 0, tweaksToGoals: 0, activeDaysOf14: 0 });
    expect(rookie).toEqual({ confidence: 40, focus: 40, mindset: 40, growth: 40, consistency: 40, overall: 40 });
    const busy = athleteCard({ deposits: 50, resetsUsed: 4, hasRefocusPlan: true, mindsetChecks: 10, mindsetCorrect: 10, reflections: 3, tweaksToGoals: 2, activeDaysOf14: 14 });
    expect(busy).toMatchObject({ confidence: 99, focus: 62, mindset: 99, growth: 66, consistency: 99 });
    expect(busy.overall).toBe(85);
  });
});
