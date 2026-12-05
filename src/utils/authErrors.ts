/** Turns Firebase / sign-in errors into short, friendly messages. Never exposes raw codes to athletes. */
export function authErrorMessage(error: unknown): string {
  const code = typeof error === 'object' && error && 'code' in error ? String((error as { code: unknown }).code) : '';
  switch (code) {
    case 'auth/invalid-email':
      return 'That email address doesn’t look right.';
    case 'auth/email-already-in-use':
      return 'An account already uses this email. Try signing in instead.';
    case 'auth/weak-password':
      return 'Choose a stronger password.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email or password is incorrect.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'No connection. Check your signal and try again.';
    case 'auth/user-disabled':
      return 'This account has been turned off. Contact support for help.';
    case 'auth/account-exists-with-different-credential':
      return 'This email is already used with a different sign-in method. Sign in that way first.';
    case 'auth/requires-recent-login':
      return 'For your security, please sign in again and retry.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

/** True when the user closed the Apple/Google sheet; callers should stay quiet. */
export function isSignInCancelled(error: unknown): boolean {
  const code = typeof error === 'object' && error && 'code' in error ? String((error as { code: unknown }).code) : '';
  return code === 'ERR_REQUEST_CANCELED' || code === 'ERR_CANCELED' || code === 'SIGN_IN_CANCELLED' || code === '-5';
}
