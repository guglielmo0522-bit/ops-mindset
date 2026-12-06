import { useState } from 'react';

import { AppText, Button, DeleteAccountButton, Screen } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { resendVerificationEmail, signOut } from '@/services/auth';
import { authErrorMessage } from '@/utils/authErrors';

/** Password accounts must verify their email before using the app (parents need it before consent). */
export default function VerifyEmail() {
  const { user, refreshVerification } = useAuth();
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState<'check' | 'resend' | null>(null);

  async function check() {
    setBusy('check');
    setMessage(null);
    try {
      const ok = await refreshVerification();
      if (!ok) setMessage('Not verified yet. Tap the link in the email, then try again.');
    } catch (e) {
      setMessage(authErrorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  async function resend() {
    setBusy('resend');
    setMessage(null);
    try {
      await resendVerificationEmail();
      setMessage('Sent. Check your inbox and spam folder.');
    } catch (e) {
      setMessage(authErrorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Screen
      footer={
        <>
          <Button label="I’ve verified my email" onPress={check} loading={busy === 'check'} />
          <Button label="Resend email" variant="outline" onPress={resend} loading={busy === 'resend'} />
          <Button label="Use a different account" variant="ghost" onPress={() => signOut()} />
          <DeleteAccountButton />
        </>
      }
    >
      <AppText variant="h1">Check your email</AppText>
      <AppText color="textSecondary">
        We sent a link to {user?.email}. Tap it to confirm your email, then come back here.
      </AppText>
      {message ? (
        <AppText variant="bodySmall" color="textSecondary" accessibilityLiveRegion="polite">
          {message}
        </AppText>
      ) : null}
    </Screen>
  );
}
