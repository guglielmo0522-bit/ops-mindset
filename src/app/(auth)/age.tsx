import { router } from 'expo-router';

import { AppText, BirthDateForm, Screen } from '@/components';
import { useAuth } from '@/providers/AuthProvider';

/** Neutral age screen. Under-13 answers go to the "ask a parent" screen, which cannot go back here. */
export default function AgeCheck() {
  const { setSignUpIntent } = useAuth();

  return (
    <Screen>
      <AppText variant="h1">When were you born?</AppText>
      <AppText color="textSecondary">We use this to set up the right kind of account.</AppText>
      <BirthDateForm
        onSubmit={(birthDate, band) => {
          if (band === 'child') {
            setSignUpIntent(null);
            router.replace('/(auth)/under-13');
          } else if (band === 'teen') {
            setSignUpIntent({ birthDate, band, role: 'athlete' });
            router.push('/(auth)/sign-up');
          } else {
            setSignUpIntent({ birthDate, band, role: 'athlete' });
            router.push('/(auth)/who');
          }
        }}
      />
    </Screen>
  );
}
