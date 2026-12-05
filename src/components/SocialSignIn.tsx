import * as AppleAuthentication from 'expo-apple-authentication';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { isAppleSignInAvailable, isGoogleSignInConfigured, signInWithApple, signInWithGoogle } from '@/services/auth';
import { minTouchTarget, useTheme } from '@/theme';
import { authErrorMessage, isSignInCancelled } from '@/utils/authErrors';

import { AppText } from './AppText';
import { Button } from './Button';

/** Sign in with Apple (iOS) and Google. Errors are reported through onError; cancellations are silent. */
export function SocialSignIn({ onError, disabled }: { onError: (message: string | null) => void; disabled?: boolean }) {
  const { scheme, radii, spacing } = useTheme();
  const [appleAvailable, setAppleAvailable] = useState(false);
  const [busy, setBusy] = useState<'apple' | 'google' | null>(null);

  useEffect(() => {
    isAppleSignInAvailable().then(setAppleAvailable);
  }, []);

  async function run(kind: 'apple' | 'google') {
    onError(null);
    setBusy(kind);
    try {
      if (kind === 'apple') await signInWithApple();
      else await signInWithGoogle();
    } catch (e) {
      if (!isSignInCancelled(e)) onError(authErrorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  if (!appleAvailable && !isGoogleSignInConfigured) return null;

  return (
    <View style={{ gap: spacing.md }}>
      <AppText variant="caption" color="textMuted" center>
        or
      </AppText>
      {appleAvailable ? (
        <AppleAuthentication.AppleAuthenticationButton
          buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
          buttonStyle={
            scheme === 'dark'
              ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
              : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
          }
          cornerRadius={radii.md}
          style={styles.apple}
          onPress={() => !disabled && !busy && run('apple')}
        />
      ) : null}
      {isGoogleSignInConfigured ? (
        <Button
          label="Continue with Google"
          variant="outline"
          loading={busy === 'google'}
          disabled={disabled || !!busy}
          onPress={() => run('google')}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  apple: { height: minTouchTarget, width: '100%' },
});
