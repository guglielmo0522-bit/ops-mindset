import { cleanItems, gameDateLabel, reflectionStage, sortReflections } from '@/utils/reflections';

const ts = (seconds: number) => ({ seconds, nanoseconds: 0, toDate: () => new Date(seconds * 1000) });

describe('reflectionStage', () => {
  it('moves from reflection to follow-up to done', () => {
    expect(reflectionStage({})).toBe('needs_reflection');
    expect(reflectionStage({ completedAt: ts(1) })).toBe('needs_follow_up');
    expect(reflectionStage({ completedAt: ts(1), followUp: { workedOnGoals: true, at: ts(2) } })).toBe('done');
  });
});

describe('sortReflections', () => {
  it('puts the newest game first', () => {
    const list = [
      { id: 'a', gameDate: '2026-12-20', createdAt: ts(5) },
      { id: 'b', gameDate: '2026-12-23', createdAt: ts(1) },
      { id: 'c', gameDate: '2026-12-23', createdAt: ts(9) },
    ];
    expect(sortReflections(list).map((r) => r.id)).toEqual(['c', 'b', 'a']);
  });
});

describe('cleanItems', () => {
  it('drops blanks and keeps at most three', () => {
    expect(cleanItems([' Clean first touch ', '', '  ', 'Talked on defense', 'Stayed calm', 'Extra'])).toEqual([
      { text: 'Clean first touch' },
      { text: 'Talked on defense' },
      { text: 'Stayed calm' },
    ]);
  });
});

describe('gameDateLabel', () => {
  it('names today and yesterday', () => {
    expect(gameDateLabel('2026-12-24', '2026-12-24', '2026-12-23')).toBe('Today');
    expect(gameDateLabel('2026-12-23', '2026-12-24', '2026-12-23')).toBe('Yesterday');
    expect(gameDateLabel('2026-12-20', '2026-12-24', '2026-12-23')).not.toBe('Today');
  });
});
