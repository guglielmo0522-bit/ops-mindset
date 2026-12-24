import { athleteDetail } from '@/utils/athletes';

const today = new Date(2026, 11, 24);

describe('athleteDetail', () => {
  it('labels profiles in a parent account by age', () => {
    expect(athleteDetail({ kind: 'child', sport: 'Soccer', birthDate: '2016-01-01' }, today)).toBe('Soccer · under 13');
    expect(athleteDetail({ kind: 'child', sport: 'Tennis', birthDate: '2011-06-01' }, today)).toBe('Tennis · teen');
  });
  it('labels own-login athletes by kind', () => {
    expect(athleteDetail({ kind: 'teen', sport: 'Golf', birthDate: '2010-06-01' }, today)).toBe('Golf · teen');
    expect(athleteDetail({ kind: 'adult', sport: '', birthDate: '1990-04-02' }, today)).toBe('adult');
  });
});
