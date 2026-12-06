import { Redirect } from 'expo-router';
import { useState } from 'react';

import { AppText, Button, Checkbox, Screen, SocialSignIn, TextField } from '@/components';
import { MARKETING_OPT_IN_LABEL } from '@/constants/policy';
import { useAuth } from '@/providers/AuthProvider';
import { signUpWithEmail } from '@/services/auth';
import { authErrorMessage } from '@/utils/authErrors';
import { isValidEmail, passwordProblem } from '@/utils/validation';

export default function SignUp() {
  const { signUpIntent, setSignUpIntent } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Sign-up always starts at the age screen.
  if (!signUpIntent) return <Redirect href="/(auth)/age" />;

  const isTeen = signUpIntent.band === 'teen';
  const isParent = signUpIntent.role === 'parent';

  async function submit() {
    const eErr = isValidEmail(email) ? null : 'Enter a valid email address.';
    const pErr = passwordProblem(password);
    setEmailError(eErr);
    setPasswordError(pErr);
    if (eErr || pErr) return;
    setBusy(true);
    setFormError(null);
    try {
      await signUpWithEmail(email, password);
      // The root layout moves to the email-verification screen automatically.
    } catch (e) {
      setFormError(authErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <AppText variant="h1">{isParent ? 'Create your parent account' : 'Create your account'}</AppText>
      <AppText color="textSecondary">
        {isTeen
          ? 'After this, you’ll ask a parent or guardian to approve your account. They’ll see your progress, not your journal.'
          : isParent
            ? 'Next you’ll add your athletes and give consent for any under 13.'
            : 'Your training stays private to you.'}
      </AppText>
      <TextField
        label="Email"
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          setEmailError(null);
        }}
        error={emailError}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={(v) => {
          setPassword(v);
          setPasswordError(null);
        }}
        error={passwordError}
        hint="At least 8 characters, with a letter and a number."
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        onSubmitEditing={submit}
      />
      {formError ? (
        <AppText variant="bodySmall" color="error" accessibilityLiveRegion="polite">
          {formError}
        </AppText>
      ) : null}
      <Checkbox
        label={MARKETING_OPT_IN_LABEL}
        checked={signUpIntent.marketingOptIn === true}
        onChange={(v) => setSignUpIntent({ ...signUpIntent, marketingOptIn: v })}
        disabled={busy}
      />
      <Button label="Create account" onPress={submit} loading={busy} />
      <SocialSignIn onError={setFormError} disabled={busy} />
    </Screen>
  );
}
