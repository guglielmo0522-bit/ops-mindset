import { celebrationFor, levelFor, LEVELS, streakMilestone } from '@/utils/game';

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
