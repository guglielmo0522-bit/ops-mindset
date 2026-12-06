import { useState } from 'react';
import { Alert } from 'react-native';

import { deleteAccount } from '@/services/accounts';
import { callableErrorMessage } from '@/services/family';

import { AppText } from './AppText';
import { Button } from './Button';

/** Permanently deletes the signed-in account after a confirmation (store requirement). */
export function DeleteAccountButton({ isParent }: { isParent?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      await deleteAccount(); // Signs out; the app returns to the welcome screen.
    } catch (e) {
      setError(callableErrorMessage(e));
      setBusy(false);
    }
  }

  function confirm() {
    Alert.alert(
      'Delete your account?',
      isParent
        ? 'This permanently deletes your login and every athlete profile in your account, with all of their goals, journal entries, reflections and progress. Linked teens keep their own accounts. This can’t be undone.'
        : 'This permanently deletes your login and all of your training data: goals, journal entries, reflections and progress. This can’t be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete account', style: 'destructive', onPress: run },
      ],
    );
  }

  return (
    <>
      {error ? (
        <AppText variant="bodySmall" color="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
      <Button label="Delete account" variant="ghost" onPress={confirm} loading={busy} />
    </>
  );
}
