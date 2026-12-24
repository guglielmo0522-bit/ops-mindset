import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { AppText, AthleteOverview, Button, ExportDataButton, Screen } from '@/components';
import { callableErrorMessage, watchAthlete, watchConsent, withdrawChildConsent } from '@/services/family';
import type { AthleteDoc, ConsentDoc, WithId } from '@/types';
import { fromLocalDate } from '@/utils/dates';

/**
 * Parent area: one athlete profile. Profiles in the parent's account show consent, progress and training details;
 * a linked teen shows progress only.
 */
export default function AthleteManage() {
  const { athleteId } = useLocalSearchParams<{ athleteId: string }>();
  const [athlete, setAthlete] = useState<WithId<AthleteDoc> | null | undefined>(undefined);
  const [consent, setConsent] = useState<ConsentDoc | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => watchAthlete(athleteId, setAthlete), [athleteId]);
  const consentId = athlete?.consentId;
  useEffect(() => (consentId ? watchConsent(consentId, setConsent) : undefined), [consentId]);

  // Deleted (here or on another device): leave the page.
  useEffect(() => {
    if (athlete === null && !busy) router.back();
  }, [athlete, busy]);

  if (!athlete) return <Screen>{null}</Screen>;

  const name = athlete.displayName;

  async function withdraw() {
    setBusy(true);
    setError(null);
    try {
      await withdrawChildConsent(athlete!.id);
      router.back();
    } catch (e) {
      setError(callableErrorMessage(e));
      setBusy(false);
    }
  }

  function confirmWithdraw() {
    Alert.alert(
      `Withdraw consent for ${name}?`,
      `This permanently deletes ${name}’s profile and everything in it: goals, journal entries, reflections and progress. This can’t be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Withdraw and delete', style: 'destructive', onPress: withdraw },
      ],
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
          {athlete.kind !== 'teen' ? <ExportDataButton athleteId={athlete.id} label={`Export ${name}’s data`} /> : null}
          {athlete.kind === 'child' ? (
            <Button label="Withdraw consent" variant="destructive" onPress={confirmWithdraw} loading={busy} />
          ) : null}
          <Button label="Back" variant="ghost" onPress={() => router.back()} disabled={busy} />
        </>
      }
    >
      <AppText variant="h1">{name}</AppText>
      <AppText color="textSecondary">
        {athlete.sport} · born {fromLocalDate(athlete.birthDate).toLocaleDateString(undefined, { dateStyle: 'long' })}
      </AppText>
      {athlete.kind === 'child' ? (
        <>
          <AppText variant="h3">Consent</AppText>
          <AppText>
            {consent
              ? `Given ${consent.grantedAt.toDate().toLocaleDateString(undefined, { dateStyle: 'long' })}.`
              : 'Given.'}{' '}
            You can see everything {name} enters. Withdrawing consent deletes {name}’s profile and all of its data.
          </AppText>
        </>
      ) : null}
      {athlete.kind === 'teen' ? (
        <AppText>
          {name} has their own login. You see their progress, like streaks and goals completed, but not their journal
          or reflections.
        </AppText>
      ) : null}
      <AthleteOverview athleteId={athlete.id} name={name} full={athlete.kind !== 'teen'} />
    </Screen>
  );
}
