import { router } from 'expo-router';

import { AppText, Button, Screen } from '@/components';

/** Shown to under-13s. They cannot create a login; a parent sets up their profile. */
export default function UnderThirteen() {
  return (
    <Screen footer={<Button label="Back to start" variant="outline" onPress={() => router.replace('/(auth)')} />}>
      <AppText variant="h1">Let’s get a parent involved</AppText>
      <AppText color="textSecondary">
        To use OPS Mindset, ask a parent or guardian to download the app and create a parent account. They can add you
        as an athlete, and you’ll pick your profile to start training.
      </AppText>
    </Screen>
  );
}
