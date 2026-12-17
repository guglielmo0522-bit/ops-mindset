jest.mock('@/lib/firebase', () => ({ db: {}, functions: {}, LOCAL_TIMES: {} }));
jest.mock('@react-native-firebase/firestore', () => ({}));
jest.mock('@react-native-firebase/functions', () => ({}));

import { callableErrorMessage } from '@/services/family';

const OFFLINE = 'You need an internet connection for this. Try again when you’re back online.';

describe('callableErrorMessage', () => {
  it('shows our own server messages', () => {
    expect(callableErrorMessage({ code: 'functions/not-found', message: 'That profile isn’t in your account.' })).toBe(
      'That profile isn’t in your account.',
    );
  });

  it('explains when there is no connection, however the SDK reports it', () => {
    expect(callableErrorMessage({ code: 'functions/unavailable', message: 'UNAVAILABLE' })).toBe(OFFLINE);
    expect(callableErrorMessage({ code: 'functions/deadline-exceeded' })).toBe(OFFLINE);
    expect(callableErrorMessage({ code: 'functions/internal', message: 'The Internet connection appears to be offline.' })).toBe(OFFLINE);
    expect(callableErrorMessage({ code: 'functions/internal', message: 'A network error occurred.' })).toBe(OFFLINE);
  });

  it('falls back to a general message', () => {
    expect(callableErrorMessage({ code: 'functions/internal', message: 'INTERNAL' })).toBe('Something went wrong. Please try again.');
    expect(callableErrorMessage(new Error('boom'))).toBe('Something went wrong. Please try again.');
  });
});
