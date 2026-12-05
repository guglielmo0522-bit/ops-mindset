import { paths } from '@/types';

describe('Firestore paths', () => {
  it('builds athlete paths', () => {
    expect(paths.athlete('a1')).toBe('athletes/a1');
    expect(paths.athleteCollection('a1', 'goals')).toBe('athletes/a1/goals');
    expect(paths.progressSummary('a1')).toBe('athletes/a1/summary/progress');
    expect(paths.focusPlan('a1')).toBe('athletes/a1/focus/plan');
  });
});
