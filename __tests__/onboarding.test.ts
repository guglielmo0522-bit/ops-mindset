jest.mock('@/lib/firebase', () => ({ db: {} }));
jest.mock('@react-native-firebase/firestore', () => ({}));

import { COMMITMENT, COMMITMENT_VERSION } from '@/content/commitment';
import { LEVELS, levelLabel } from '@/content/sports';
import { onboardingFields } from '@/services/athletes';

describe('onboardingFields', () => {
  it('tidies text and records the Commitment version', () => {
    expect(
      onboardingFields({ displayName: '  Mia ', sport: ' Track  & Field ', position: ' Sprinter ', level: 'club', commitmentSignedName: ' Mia  Lopez ' }),
    ).toEqual({
      displayName: 'Mia',
      sport: 'Track & Field',
      position: 'Sprinter',
      level: 'club',
      commitmentSignedName: 'Mia Lopez',
      commitmentVersion: COMMITMENT_VERSION,
    });
  });

  it('leaves out empty optional fields, which the security rules would reject as empty strings', () => {
    const fields = onboardingFields({ displayName: 'Sam', sport: 'Tennis', position: '   ', commitmentSignedName: 'Sam' });
    expect(fields).not.toHaveProperty('position');
    expect(fields).not.toHaveProperty('level');
  });
});

describe('content', () => {
  it('keeps the Commitment complete', () => {
    const text = COMMITMENT.sections.map((s) => s.body).join(' ');
    expect(text).toContain('I can control how I respond');
    expect(text).toContain('one performance does not define me');
    expect(text).toContain('becoming the best athlete I can be');
  });

  it('labels every competitive level', () => {
    expect(LEVELS).toHaveLength(7);
    expect(levelLabel('high_school')).toBe('High school');
    expect(levelLabel(undefined)).toBeNull();
  });
});
