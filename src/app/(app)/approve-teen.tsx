import { router } from 'expo-router';
import { useState } from 'react';

import { AppText, Button, Screen, TextField } from '@/components';
import { callableErrorMessage } from '@/services/family';
import { approveTeenLink } from '@/services/teenLinks';

/** For parents whose account email differs from the one the teen typed: approve with the emailed code. */
export default function ApproveTeen() {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [approvedName, setApprovedName] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const { teenDisplayName } = await approveTeenLink({ code });
      setApprovedName(teenDisplayName);
    } catch (e) {
      setError(callableErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  if (approvedName) {
    return (
      <Screen footer={<Button label="Done" onPress={() => router.back()} />}>
        <AppText variant="h1">{approvedName} is linked</AppText>
        <AppText color="textSecondary">
          {approvedName} can start training now. You’ll see their progress in the parent area.
        </AppText>
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <>
          {error ? (
            <AppText variant="bodySmall" color="error" accessibilityLiveRegion="polite">
              {error}
            </AppText>
          ) : null}
          <Button label="Approve" onPress={submit} loading={busy} disabled={code.replace(/[^A-Za-z0-9]/g, '').length < 8} />
          <Button label="Cancel" variant="ghost" onPress={() => router.back()} disabled={busy} />
        </>
      }
    >
      <AppText variant="h1">Enter a code</AppText>
      <AppText color="textSecondary">
        Type the 8-character code from the email your teen sent you. Approving lets them train and shows you their
        progress, but not their journal or reflections.
      </AppText>
      <TextField
        label="Code"
        value={code}
        onChangeText={(v) => setCode(v.toUpperCase())}
        placeholder="ABCD-EFGH"
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={9}
        onSubmitEditing={submit}
      />
    </Screen>
  );
}
