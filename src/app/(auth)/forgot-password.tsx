import { useState } from 'react';

import { AppText, Button, Screen, TextField } from '@/components';
import { sendPasswordReset } from '@/services/auth';
import { authErrorMessage } from '@/utils/authErrors';
import { isValidEmail } from '@/utils/validation';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await sendPasswordReset(email);
      setSent(true);
    } catch (e) {
      // Don't reveal whether an account exists for this email.
      const msg = authErrorMessage(e);
      if (msg.startsWith('Email or password')) setSent(true);
      else setError(msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <AppText variant="h1">Reset your password</AppText>
      {sent ? (
        <AppText color="textSecondary">If an account uses {email.trim()}, a reset link is on its way. Check your inbox.</AppText>
      ) : (
        <>
          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            error={error}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            onSubmitEditing={submit}
          />
          <Button label="Send reset link" onPress={submit} loading={busy} />
        </>
      )}
    </Screen>
  );
}
