import { AppText, Button, Screen } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { signOut } from '@/services/auth';

/** Temporary signed-in home. Replaced by the profile picker and Home dashboard in later groups. */
export default function Home() {
  const { user, signUpIntent, adminRole } = useAuth();
  return (
    <Screen footer={<Button label="Sign out" variant="outline" onPress={() => signOut()} />}>
      <AppText variant="h1">You’re signed in</AppText>
      <AppText color="textSecondary">{user?.email}</AppText>
      {signUpIntent ? (
        <AppText variant="bodySmall" color="textMuted">
          New account: {signUpIntent.band}, {signUpIntent.role}
        </AppText>
      ) : null}
      {adminRole ? (
        <AppText variant="bodySmall" color="textMuted">
          Role: {adminRole}
        </AppText>
      ) : null}
    </Screen>
  );
}
