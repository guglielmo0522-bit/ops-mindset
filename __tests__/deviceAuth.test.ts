jest.mock('expo-local-authentication', () => ({}));

import { athleteDetail } from '@/utils/athletes';
import { DEVICE_AUTH_GRACE_MS, isWithinGrace } from '@/services/deviceAuth';

describe('isWithinGrace', () => {
  const now = 1_000_000;
  it('allows a follow-on step shortly after a device check', () => {
    expect(isWithinGrace(now - 5_000, now)).toBe(true);
  });
  it('asks again once the grace period has passed', () => {
    expect(isWithinGrace(now - DEVICE_AUTH_GRACE_MS, now)).toBe(false);
  });
  it('asks when there has been no check, or the clock went backwards', () => {
    expect(isWithinGrace(0, now)).toBe(false);
    expect(isWithinGrace(now + 10, now)).toBe(false);
  });
});

describe('athleteDetail', () => {
  it('labels each kind of athlete', () => {
    expect(athleteDetail({ sport: 'Soccer', kind: 'child' })).toBe('Soccer · under 13');
    expect(athleteDetail({ sport: 'Tennis', kind: 'adult' })).toBe('Tennis · adult');
  });
});
