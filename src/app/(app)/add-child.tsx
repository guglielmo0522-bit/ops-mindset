import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, BirthDateForm, Button, Checkbox, Screen, TextField } from '@/components';
import { CHILD_CONSENT_STATEMENT, CHILD_PRIVACY_NOTICE } from '@/constants/childNotice';
import { CONSENT, DISCLAIMER } from '@/constants/policy';
import { useAuth } from '@/providers/AuthProvider';
import { addChildProfile, callableErrorMessage, type NewChild } from '@/services/family';
import { useTheme } from '@/theme';
import { CHILD_PROFILE_LIMITS } from '@/types';

type Step = { name: 'details' } | { name: 'tooOld' } | { name: 'consent'; child: NewChild } | { name: 'done'; child: NewChild };

/**
 * Parent adds an under-13 athlete: details → children's privacy notice and consent → done.
 * Consent is "email plus": the server records it and emails the parent now and again later.
 */
export default function AddChild() {
  const [step, setStep] = useState<Step>({ name: 'details' });

  if (step.name === 'tooOld') return <TooOld onBack={() => setStep({ name: 'details' })} />;
  if (step.name === 'consent') {
    return (
      <Consent
        child={step.child}
        onBack={() => setStep({ name: 'details' })}
        onDone={() => setStep({ name: 'done', child: step.child })}
      />
    );
  }
  if (step.name === 'done') return <Done child={step.child} />;
  return <Details onTooOld={() => setStep({ name: 'tooOld' })} onNext={(child) => setStep({ name: 'consent', child })} />;
}

function Details({ onNext, onTooOld }: { onNext: (child: NewChild) => void; onTooOld: () => void }) {
  const [displayName, setDisplayName] = useState('');
  const [sport, setSport] = useState('');
  const [error, setError] = useState<string | null>(null);

  return (
    <Screen footer={<Button label="Cancel" variant="ghost" onPress={() => router.back()} />}>
      <AppText variant="h1">Add an athlete</AppText>
      <AppText color="textSecondary">
        For athletes under 13. Their profile lives in your account, and you can see everything they enter.
      </AppText>
      <TextField
        label="First name or nickname"
        value={displayName}
        onChangeText={(v) => {
          setError(null);
          setDisplayName(v);
        }}
        maxLength={CHILD_PROFILE_LIMITS.displayNameMax}
        autoCapitalize="words"
        autoComplete="off"
        hint="No last name needed."
      />
      <TextField
        label="Sport"
        value={sport}
        onChangeText={(v) => {
          setError(null);
          setSport(v);
        }}
        maxLength={CHILD_PROFILE_LIMITS.sportMax}
        autoCapitalize="words"
        placeholder="Soccer, tennis, swimming…"
      />
      <AppText variant="label" color="textSecondary">
        Date of birth
      </AppText>
      {error ? (
        <AppText variant="bodySmall" color="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
      <BirthDateForm
        onSubmit={(birthDate, band) => {
          const name = displayName.trim();
          const sportName = sport.trim();
          if (!name || !sportName) {
            setError('Enter your athlete’s name and sport.');
            return;
          }
          if (band !== 'child') onTooOld();
          else onNext({ displayName: name, sport: sportName, birthDate });
        }}
      />
    </Screen>
  );
}

function TooOld({ onBack }: { onBack: () => void }) {
  return (
    <Screen footer={<Button label="Back" variant="outline" onPress={onBack} />}>
      <AppText variant="h1">They can have their own login</AppText>
      <AppText color="textSecondary">
        Athletes 13 and older sign up on their own device with their own login, then send you a request to link to
        your account. Once you approve it, you’ll see their progress.
      </AppText>
    </Screen>
  );
}

function Consent({ child, onBack, onDone }: { child: NewChild; onBack: () => void; onDone: () => void }) {
  const { spacing } = useTheme();
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await addChildProfile(child);
      onDone();
    } catch (e) {
      setError(callableErrorMessage(e));
    } finally {
      setBusy(false);
    }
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
          <Button label={`Agree and add ${child.displayName}`} onPress={submit} disabled={!agreed} loading={busy} />
          <Button label="Back" variant="ghost" onPress={onBack} disabled={busy} />
        </>
      }
    >
      <AppText variant="h1">Children’s privacy notice</AppText>
      <AppText color="textSecondary">
        Please read this before adding {child.displayName}. We’ll also email you a copy.
      </AppText>
      {CHILD_PRIVACY_NOTICE.map((s) => (
        <View key={s.heading} style={{ gap: spacing.xs }}>
          <AppText variant="h3">{s.heading}</AppText>
          <AppText>{s.body}</AppText>
        </View>
      ))}
      <View style={{ gap: spacing.xs }}>
        <AppText variant="h3">Not medical advice</AppText>
        <AppText>{DISCLAIMER}</AppText>
      </View>
      <Checkbox label={CHILD_CONSENT_STATEMENT} checked={agreed} onChange={setAgreed} disabled={busy} />
      <AppText variant="caption" color="textMuted">
        Notice version {CONSENT.noticeVersion}
      </AppText>
    </Screen>
  );
}

function Done({ child }: { child: NewChild }) {
  const { user } = useAuth();
  const days = Math.round(CONSENT.followUpDelayHours / 24);
  return (
    <Screen footer={<Button label="Done" onPress={() => router.back()} />}>
      <AppText variant="h1">{child.displayName} is all set</AppText>
      <AppText color="textSecondary">
        We’ve emailed a confirmation to {user?.email}, and we’ll send a short reminder in {days} days. You can
        withdraw consent at any time from {child.displayName}’s page.
      </AppText>
    </Screen>
  );
}
