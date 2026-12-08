import { router } from 'expo-router';
import { useState } from 'react';

import { AppText, Button, DeleteAccountButton, Screen } from '@/components';
import { deviceAuthMessage, useActiveAthlete, useOpenParentArea } from '@/providers/ActiveAthleteProvider';
import { useAuth } from '@/providers/AuthProvider';
import { signOut } from '@/services/auth';

/**
 * Account and profiles. Parents: switch profile or open the parent area (both need Face ID / passcode).
 * Teens and adults: sign out or delete their account.
 */
export default function Account() {
  const { user, account, adminRole } = useAuth();
  const { activeAthlete, leaveAthlete } = useActiveAthlete();
  const parentArea = useOpenParentArea();
  const [message, setMessage] = useState<string | null>(null);
  const isParent = account?.accountType === 'parent';

  async function switchProfile() {
    setMessage(null);
    setMessage(deviceAuthMessage(await leaveAthlete()));
  }

  const error = message ?? parentArea.message;

  return (
    <Screen footer={<Button label="Done" variant="ghost" onPress={() => router.back()} />}>
      <AppText variant="h1">{activeAthlete?.displayName ?? 'Account'}</AppText>
      {isParent ? (
        <>
          <AppText color="textSecondary">This profile is part of a parent account.</AppText>
          <Button label="Switch profile" variant="outline" onPress={switchProfile} />
          <Button label="Parent area" variant="secondary" onPress={parentArea.open} />
        </>
      ) : (
        <>
          <AppText color="textSecondary">{user?.email}</AppText>
          {account?.accountType === 'teen' ? (
            <AppText variant="bodySmall" color="textMuted">
              Linked to your parent. They see your progress, not your journal or reflections.
            </AppText>
          ) : null}
          {adminRole ? (
            <AppText variant="bodySmall" color="textMuted">
              Role: {adminRole}
            </AppText>
          ) : null}
          <Button label="Sign out" variant="outline" onPress={() => signOut()} />
          <DeleteAccountButton />
        </>
      )}
      {error ? (
        <AppText variant="bodySmall" color="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </Screen>
  );
}
