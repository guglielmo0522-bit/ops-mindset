jest.mock('@/lib/firebase', () => ({ db: {} }));
jest.mock('@react-native-firebase/firestore', () => ({}));
jest.mock('@react-native-firebase/functions', () => ({}));
jest.mock('@/services/auth', () => ({ signOut: jest.fn() }));

import { accountTypeFor, newUserFields } from '@/services/accounts';

describe('accountTypeFor', () => {
  it('makes 13–17s teen accounts regardless of choice', () => {
    expect(accountTypeFor({ birthDate: '2011-01-01', band: 'teen', role: 'parent' })).toBe('teen');
  });
  it('lets adults choose athlete or parent', () => {
    expect(accountTypeFor({ birthDate: '1990-01-01', band: 'adult', role: 'athlete' })).toBe('adult');
    expect(accountTypeFor({ birthDate: '1990-01-01', band: 'adult', role: 'parent' })).toBe('parent');
  });
  it('never creates an account for an under-13', () => {
    expect(() => accountTypeFor({ birthDate: '2016-01-01', band: 'child', role: 'athlete' })).toThrow();
  });
});

describe('newUserFields', () => {
  it('starts teens unlocked (parent approval is off) and keeps their date of birth', () => {
    expect(newUserFields('t@x.com', { birthDate: '2011-06-01', band: 'teen', role: 'athlete' })).toEqual({
      email: 't@x.com',
      accountType: 'teen',
      birthDate: '2011-06-01',
      linkStatus: 'none',
    });
  });
  it('does not keep a parent’s own date of birth', () => {
    expect(newUserFields('p@x.com', { birthDate: '1985-01-01', band: 'adult', role: 'parent' })).toEqual({
      email: 'p@x.com',
      accountType: 'parent',
      linkStatus: 'none',
    });
  });
});
