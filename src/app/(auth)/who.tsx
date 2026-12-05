import { router } from 'expo-router';

import { AppText, Button, Screen } from '@/components';
import { useAuth } from '@/providers/AuthProvider';

/** Adults choose whether they're training themselves or setting up their kids. */
export default function Who() {
  const { signUpIntent, setSignUpIntent } = useAuth();

  function choose(role: 'athlete' | 'parent') {
    if (signUpIntent) setSignUpIntent({ ...signUpIntent, role });
    router.push('/(auth)/sign-up');
  }

  return (
    <Screen>
      <AppText variant="h1">Who’s training?</AppText>
      <AppText color="textSecondary">You can add more athletes to a parent account later.</AppText>
      <Button label="I’m the athlete" onPress={() => choose('athlete')} />
      <Button label="I’m a parent or guardian" variant="secondary" onPress={() => choose('parent')} />
    </Screen>
  );
}
