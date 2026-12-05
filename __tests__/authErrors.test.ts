import { authErrorMessage, isSignInCancelled } from '@/utils/authErrors';

describe('authErrorMessage', () => {
  it('hides whether the email or the password was wrong', () => {
    expect(authErrorMessage({ code: 'auth/user-not-found' })).toBe(authErrorMessage({ code: 'auth/wrong-password' }));
  });
  it('explains connection problems', () => {
    expect(authErrorMessage({ code: 'auth/network-request-failed' })).toMatch(/connection/i);
  });
  it('falls back to a generic message', () => {
    expect(authErrorMessage(new Error('boom'))).toBe('Something went wrong. Please try again.');
    expect(authErrorMessage(null)).toBe('Something went wrong. Please try again.');
  });
});

describe('isSignInCancelled', () => {
  it('detects Apple and Google cancellations', () => {
    expect(isSignInCancelled({ code: 'ERR_REQUEST_CANCELED' })).toBe(true);
    expect(isSignInCancelled({ code: 'SIGN_IN_CANCELLED' })).toBe(true);
    expect(isSignInCancelled({ code: 'auth/invalid-credential' })).toBe(false);
  });
});
