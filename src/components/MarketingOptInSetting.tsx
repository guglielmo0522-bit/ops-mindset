import { useState } from 'react';

import { MARKETING_OPT_IN_LABEL } from '@/constants/policy';
import { useAuth } from '@/providers/AuthProvider';
import { setMarketingOptIn } from '@/services/accounts';

import { AppText } from './AppText';
import { Checkbox } from './Checkbox';

/** Settings switch for OPS news and offers by email, bound to the signed-in account. */
export function MarketingOptInSetting() {
  const { user, account } = useAuth();
  const [error, setError] = useState<string | null>(null);
  if (!user || !account) return null;

  return (
    <>
      <Checkbox
        label={MARKETING_OPT_IN_LABEL}
        checked={account.marketingOptIn?.optedIn === true}
        onChange={(optedIn) => {
          setError(null);
          setMarketingOptIn(user.uid, optedIn).catch(() => setError('We couldn’t save that. Please try again.'));
        }}
      />
      {error ? (
        <AppText variant="bodySmall" color="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
      <AppText variant="caption" color="textMuted">
        You can unsubscribe here or from any email at any time.
      </AppText>
    </>
  );
}
