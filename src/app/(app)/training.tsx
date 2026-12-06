import { useState } from 'react';

import { AppText, Button, Screen } from '@/components';
import { deviceAuthMessage, useActiveAthlete, useOpenParentArea } from '@/providers/ActiveAthleteProvider';

/** The active athlete's space. Placeholder until the Home dashboard (Phase 2: onboarding and Home). */
export default function Training() {
  const { activeAthlete, leaveAthlete } = useActiveAthlete();
  const parentArea = useOpenParentArea();
  const [message, setMessage] = useState<string | null>(null);

  if (!activeAthlete) return <Screen>{null}</Screen>;

  async function switchProfile() {
    setMessage(null);
    setMessage(deviceAuthMessage(await leaveAthlete()));
  }

  const error = message ?? parentArea.message;

  return (
    <Screen
      footer={
        <>
          {error ? (
            <AppText variant="bodySmall" color="error" accessibilityLiveRegion="polite">
              {error}
            </AppText>
          ) : null}
          <Button label="Switch profile" variant="outline" onPress={switchProfile} />
          <Button label="Parent area" variant="ghost" onPress={parentArea.open} />
        </>
      }
    >
      <AppText variant="h1">Hi, {activeAthlete.displayName}</AppText>
      <AppText color="textSecondary">Your training home is coming soon.</AppText>
      {activeAthlete.kind === 'child' ? (
        <AppText variant="bodySmall" color="textMuted">
          Your parent can see what you write in OPS Mindset.
        </AppText>
      ) : null}
    </Screen>
  );
}
