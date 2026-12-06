import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, ProfileCard, Screen } from '@/components';
import { deviceAuthMessage, useActiveAthlete, useOpenParentArea } from '@/providers/ActiveAthleteProvider';
import { useTheme } from '@/theme';
import { athleteDetail } from '@/utils/athletes';

/** "Who's training?" Picking a profile needs Face ID, Touch ID or the passcode. */
export default function ProfilePicker() {
  const { spacing } = useTheme();
  const { athletes, selectAthlete, deviceUnlocked } = useActiveAthlete();
  const parentArea = useOpenParentArea();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function pick(id: string) {
    setBusyId(id);
    setMessage(null);
    try {
      setMessage(deviceAuthMessage(await selectAthlete(id)));
    } finally {
      setBusyId(null);
    }
  }

  const list = athletes ?? [];
  const error = message ?? parentArea.message;

  return (
    <Screen footer={<Button label="Parent area" variant="outline" onPress={parentArea.open} />}>
      <AppText variant="h1">Who’s training?</AppText>
      {list.length === 0 ? (
        <AppText color="textSecondary">No athletes yet. Open the parent area to add one.</AppText>
      ) : (
        <View style={{ gap: spacing.md }}>
          {list.map((a) => (
            <ProfileCard
              key={a.id}
              name={a.displayName}
              detail={athleteDetail(a)}
              onPress={() => pick(a.id)}
              disabled={busyId !== null}
            />
          ))}
        </View>
      )}
      {error ? (
        <AppText variant="bodySmall" color="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
      {deviceUnlocked ? (
        <AppText variant="bodySmall" color="textMuted">
          This device has no passcode, so anyone holding it can switch profiles or open the parent area. Set a
          passcode in the device settings to keep them private.
        </AppText>
      ) : null}
    </Screen>
  );
}
