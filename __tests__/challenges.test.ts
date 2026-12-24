import { addDays } from '@/utils/dates';
import { challengeDay, challengeState, challengeTrack, finishesChallenge } from '@/utils/challenges';

const today = '2026-12-24';
const doc = (startedOn: string, dates: string[], extra = {}) => ({ startedOn, checkIns: dates.map((date) => ({ date, answer: 'yes' as const })), ...extra });

describe('challengeState', () => {
  it('is locked until its exercise is done, then available', () => {
    expect(challengeState(null, false, today)).toEqual({ kind: 'locked' });
    expect(challengeState(null, true, today)).toEqual({ kind: 'available' });
  });
  it('counts the days and today’s check-in', () => {
    expect(challengeState(doc('2026-12-22', ['2026-12-22']), true, today)).toEqual({ kind: 'active', day: 3, checkedInToday: false, checkIns: 1 });
    expect(challengeState(doc('2026-12-24', ['2026-12-24']), true, today)).toMatchObject({ day: 1, checkedInToday: true });
  });
  it('finishes after the week, with a badge for 5 check-ins', () => {
    const five = ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14'];
    expect(challengeState(doc('2026-12-10', five), true, today)).toEqual({ kind: 'finished', badge: true, checkIns: 5 });
    expect(challengeState(doc('2026-12-10', five.slice(0, 3)), true, today)).toEqual({ kind: 'finished', badge: false, checkIns: 3 });
  });
  it('uses the stored badge once completed', () => {
    expect(challengeState(doc('2026-12-23', [], { completedAt: {}, badge: true }) as never, true, today)).toMatchObject({ kind: 'finished', badge: true });
  });
});

describe('track and finishing', () => {
  it('lays out the seven days with answers', () => {
    const track = challengeTrack(doc('2026-12-20', ['2026-12-21']), addDays);
    expect(track).toHaveLength(7);
    expect(track[1]).toEqual({ day: 2, date: '2026-12-21', answer: 'yes' });
    expect(track[0].answer).toBeNull();
  });
  it('knows when a check-in finishes the week', () => {
    expect(challengeDay('2026-12-18', today)).toBe(7);
    expect(finishesChallenge(doc('2026-12-18', []), today)).toBe(true);
    expect(finishesChallenge(doc('2026-12-23', []), today)).toBe(false);
    expect(finishesChallenge(doc('2026-12-23', ['a', 'b', 'c', 'd', 'e', 'f']), today)).toBe(true);
  });
});
