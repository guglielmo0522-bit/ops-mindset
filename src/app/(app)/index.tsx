import { AppText, Button, Screen } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { signOut } from '@/services/auth';

/** Temporary signed-in home. Replaced by the profile picker and Home dashboard in later groups. */
export default function Home() {
  const { user, account, adminRole } = useAuth();
  return (
    <Screen footer={<Button label="Sign out" variant="outline" onPress={() => signOut()} />}>
      <AppText variant="h1">You’re signed in</AppText>
      <AppText color="textSecondary">{user?.email}</AppText>
      <AppText variant="bodySmall" color="textMuted">
        Account: {account?.accountType}
        {account?.accountType === 'teen' ? ` · parent link ${account.linkStatus}` : ''}
      </AppText>
      {adminRole ? (
        <AppText variant="bodySmall" color="textMuted">
          Role: {adminRole}
        </AppText>
      ) : null}
    </Screen>
  );
}
