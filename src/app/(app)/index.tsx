import { AppText, Button, DeleteAccountButton, MarketingOptInSetting, Screen } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { signOut } from '@/services/auth';

/** Temporary home for teen and adult accounts. Replaced by onboarding and the Home dashboard in later groups. */
export default function Home() {
  const { user, account, adminRole } = useAuth();
  return (
    <Screen
      footer={
        <>
          <Button label="Sign out" variant="outline" onPress={() => signOut()} />
          <DeleteAccountButton />
        </>
      }
    >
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
      <AppText variant="h2">Email</AppText>
      <MarketingOptInSetting />
    </Screen>
  );
}
