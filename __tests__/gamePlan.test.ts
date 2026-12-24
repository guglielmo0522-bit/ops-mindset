import { nextStep, type PlanInputs } from '@/utils/gamePlan';

const base: PlanInputs = {
  today: '2026-12-24',
  needsReflection: [],
  needsFollowUp: [],
  activeGoals: 2,
  goalsWorkedOnToday: 0,
  deposits: 5,
  hasRoutine: true,
  activeToday: false,
};

describe('nextStep', () => {
  it('asks for Keeps & Tweaks on a past game first', () => {
    const s = nextStep({ ...base, needsReflection: [{ id: 'r1', gameDate: '2026-12-23' }], activeGoals: 0 });
    expect(s).toMatchObject({ kind: 'reflect', reflectionId: 'r1' });
  });
  it('waits until tomorrow to reflect on today’s game', () => {
    expect(nextStep({ ...base, needsReflection: [{ id: 'r1', gameDate: '2026-12-24' }] }).kind).toBe('practice');
  });
  it('sets up the basics: a goal, then a deposit', () => {
    expect(nextStep({ ...base, activeGoals: 0, deposits: 0 }).kind).toBe('firstGoal');
    expect(nextStep({ ...base, deposits: 0 }).kind).toBe('firstDeposit');
  });
  it('suggests practice until a goal is worked on today', () => {
    expect(nextStep(base).kind).toBe('practice');
  });
  it('follows up on a game once goals were worked on', () => {
    expect(nextStep({ ...base, goalsWorkedOnToday: 1, needsFollowUp: [{ id: 'r2', gameDate: '2026-12-20' }] })).toMatchObject({ kind: 'followUp', reflectionId: 'r2' });
  });
  it('then the routine, then done', () => {
    expect(nextStep({ ...base, goalsWorkedOnToday: 1, hasRoutine: false }).kind).toBe('routine');
    expect(nextStep({ ...base, goalsWorkedOnToday: 1 }).kind).toBe('done');
  });
});
