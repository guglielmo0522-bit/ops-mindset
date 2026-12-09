import { useState } from 'react';

import { exportMyData } from '@/services/dataExport';
import { callableErrorMessage } from '@/services/family';

import { AppText } from './AppText';
import { Button } from './Button';

/** Exports the account, or one profile when athleteId is given, as a JSON file through the share sheet. */
export function ExportDataButton({ athleteId, label = 'Export my data' }: { athleteId?: string; label?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      await exportMyData(athleteId);
    } catch (e) {
      setError(callableErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {error ? (
        <AppText variant="bodySmall" color="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
      <Button label={label} variant="outline" onPress={run} loading={busy} />
    </>
  );
}
