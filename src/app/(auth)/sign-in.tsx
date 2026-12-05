import { router } from 'expo-router';
import { useState } from 'react';

import { AppText, Button, Screen, SocialSignIn, TextField } from '@/components';
import { signInWithEmail } from '@/services/auth';
import { authErrorMessage } from '@/utils/authErrors';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!email || !password) return;
    setBusy(true);
    setError(null);
    try {
      await signInWithEmail(email, password);
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <AppText variant="h1">Welcome back</AppText>
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={submit}
      />
      {error ? (
        <AppText variant="bodySmall" color="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
      <Button label="Sign in" onPress={submit} loading={busy} disabled={!email || !password} />
      <Button label="Forgot password?" variant="ghost" onPress={() => router.push('/(auth)/forgot-password')} />
      <SocialSignIn onError={setError} disabled={busy} />
    </Screen>
  );
}
