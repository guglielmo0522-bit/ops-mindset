import { router } from 'expo-router';

import { AppText, Button, CommitmentText, Screen } from '@/components';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';

/** Reread the signed Mental Game Commitment. */
export default function Commitment() {
  const { activeAthlete } = useActiveAthlete();
  const signedAt = activeAthlete?.commitmentSignedAt?.toDate();
  return (
    <Screen footer={<Button label="Done" onPress={() => router.back()} />}>
      <CommitmentText />
      {activeAthlete?.commitmentSignedName ? (
        <AppText color="textSecondary">
          Signed by {activeAthlete.commitmentSignedName}
          {signedAt ? ` on ${signedAt.toLocaleDateString(undefined, { dateStyle: 'long' })}` : ''}.
        </AppText>
      ) : null}
    </Screen>
  );
}
