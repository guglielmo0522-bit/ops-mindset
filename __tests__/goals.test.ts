import { firstSentence } from '@/components/Hint';
import { activeGoals, cleanGoalText, mindsetCheckFrom, refocusFrom, soundsLikeOutcome, sortGoals, workedOnOn } from '@/utils/goals';

describe('soundsLikeOutcome', () => {
  it('flags outcome expectations from the book', () => {
    expect(soundsLikeOutcome('I need to score today.')).toBe(true);
    expect(soundsLikeOutcome('I want to be a starter.')).toBe(true);
    expect(soundsLikeOutcome('I need to win.')).toBe(true);
    expect(soundsLikeOutcome('Win every match')).toBe(true);
  });
  it('accepts performance goals the athlete controls', () => {
    expect(soundsLikeOutcome('I will practice creating space, making effective runs, and hitting my target.')).toBe(false);
    expect(soundsLikeOutcome('Set feet')).toBe(false);
    expect(soundsLikeOutcome('Communicate with my team on every corner')).toBe(false);
    expect(soundsLikeOutcome('Start each rep with a reset breath')).toBe(false);
  });
});

describe('cleanGoalText', () => {
  it('trims, collapses spaces and caps the length', () => {
    expect(cleanGoalText('  Set   feet  ', 200)).toBe('Set feet');
    expect(cleanGoalText('   ', 200)).toBeNull();
    expect(cleanGoalText('abcdef', 3)).toBe('abc');
  });
});

describe('goal lists', () => {
  const ts = (seconds: number) => ({ seconds, nanoseconds: 0, toDate: () => new Date(seconds * 1000) });
  const goals = [
    { id: 'old', status: 'active' as const, createdAt: ts(1), workedOnDates: ['2026-12-24'] },
    { id: 'done', status: 'achieved' as const, createdAt: ts(5), workedOnDates: [] },
    { id: 'new', status: 'active' as const, createdAt: ts(3), workedOnDates: [] },
    { id: 'gone', status: 'archived' as const, createdAt: ts(9), workedOnDates: [] },
  ];
  it('sorts active goals first, newest first', () => {
    expect(sortGoals(goals).map((g) => g.id)).toEqual(['new', 'old', 'done', 'gone']);
  });
  it('keeps only active goals', () => {
    expect(activeGoals(goals).map((g) => g.id)).toEqual(['old', 'new']);
  });
  it('knows which days a goal was worked on', () => {
    expect(workedOnOn(goals[0], '2026-12-24')).toBe(true);
    expect(workedOnOn(goals[0], '2026-12-25')).toBe(false);
  });
});

describe('mindsetCheckFrom', () => {
  it('needs the two main answers', () => {
    expect(mindsetCheckFrom({ usedRightMindset: null, switched: false, trigger: '', nextTime: '' })).toBeNull();
    expect(mindsetCheckFrom({ usedRightMindset: 'yes', switched: null, trigger: '', nextTime: '' })).toBeNull();
  });
  it('keeps the trigger only when they switched', () => {
    expect(mindsetCheckFrom({ usedRightMindset: 'partly', switched: true, trigger: ' A bad call ', nextTime: 'Next play' })).toEqual({
      usedRightMindset: 'partly',
      switched: true,
      trigger: 'A bad call',
      nextTime: 'Next play',
    });
    expect(mindsetCheckFrom({ usedRightMindset: 'yes', switched: false, trigger: 'ignored', nextTime: '' })).toEqual({
      usedRightMindset: 'yes',
      switched: false,
    });
  });
});

describe('refocusFrom', () => {
  it('records whether the refocus was used and worked', () => {
    expect(refocusFrom(null, null)).toBeNull();
    expect(refocusFrom('no', 'yes')).toEqual({ used: false });
    expect(refocusFrom('yes', null)).toEqual({ used: true });
    expect(refocusFrom('yes', 'no')).toEqual({ used: true, worked: false });
  });
});


describe('firstSentence', () => {
  it('splits off the first sentence', () => {
    expect(firstSentence('Write it down. Then read it.')).toEqual({ head: 'Write it down.', rest: 'Then read it.' });
    expect(firstSentence('Just one line')).toEqual({ head: 'Just one line', rest: '' });
  });
});
