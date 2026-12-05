import { useState } from 'react';

import { AppText, BirthDateForm, Button, Screen } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { signOut } from '@/services/auth';
import type { AgeBand } from '@/constants/policy';

/**
 * For people who signed in with Apple or Google without going through the age screen first,
 * or whose account record couldn't be created. Collects date of birth (and athlete/parent for adults).
 */
export default function FinishSetup() {
  const { setSignUpIntent, signUpIntent, accountError } = useAuth();
  const [birth, setBirth] = useState<{ birthDate: string; band: AgeBand } | null>(null);
  const [blocked, setBlocked] = useState(false);

  if (blocked) {
    return (
      <Screen footer={<Button label="OK" onPress={() => signOut()} />}>
        <AppText variant="h1">Let’s get a parent involved</AppText>
        <AppText color="textSecondary">
          Ask a parent or guardian to create a parent account. They can add you as an athlete.
        </AppText>
      </Screen>
    );
  }

  if (signUpIntent) {
    return (
      <Screen>
        <AppText variant="h1">Setting up your account…</AppText>
        {accountError ? (
          <>
            <AppText color="error">{accountError}</AppText>
            <Button label="Try again" onPress={() => setSignUpIntent({ ...signUpIntent })} />
          </>
        ) : null}
      </Screen>
    );
  }

  if (birth?.band === 'adult') {
    return (
      <Screen>
        <AppText variant="h1">Who’s training?</AppText>
        <Button label="I’m the athlete" onPress={() => setSignUpIntent({ ...birth, role: 'athlete' })} />
        <Button
          label="I’m a parent or guardian"
          variant="secondary"
          onPress={() => setSignUpIntent({ ...birth, role: 'parent' })}
        />
      </Screen>
    );
  }

  return (
    <Screen footer={<Button label="Sign out" variant="ghost" onPress={() => signOut()} />}>
      <AppText variant="h1">Finish setting up</AppText>
      <AppText color="textSecondary">When were you born? We use this to set up the right kind of account.</AppText>
      <BirthDateForm
        onSubmit={(birthDate, band) => {
          if (band === 'child') setBlocked(true);
          else if (band === 'teen') setSignUpIntent({ birthDate, band, role: 'athlete' });
          else setBirth({ birthDate, band });
        }}
      />
    </Screen>
  );
}
