import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, ChoiceChips, CommitmentText, Screen, TextField } from '@/components';
import { AAR, AAR_INTRO, CONSISTENCY_NOTE, PILLARS, PILLARS_INTRO } from '@/content/intro';
import { LEVELS, SPORTS } from '@/content/sports';
import { DISCLAIMER } from '@/constants/policy';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { useAuth } from '@/providers/AuthProvider';
import { completeOnboarding } from '@/services/athletes';
import { useTheme } from '@/theme';
import { CHILD_PROFILE_LIMITS, type CompetitiveLevel } from '@/types';

type Step = 'welcome' | 'profile' | 'commitment';

const OTHER = '__other__';
const sportOptions = [...SPORTS.map((s) => ({ value: s as string, label: s })), { value: OTHER, label: 'Other' }];

/**
 * Onboarding (PLAN.md feature A): three pillars and AAR → sport profile → Mental Game Commitment.
 * Shown once per athlete profile, until onboardingCompletedAt is set.
 */
export default function Onboarding() {
  const { user, account } = useAuth();
  const { activeAthlete } = useActiveAthlete();
  const [step, setStep] = useState<Step>('welcome');

  // Profile (prefilled from the existing profile, e.g. what a parent or the teen-link screen entered)
  const knownSport = activeAthlete?.sport && (SPORTS as readonly string[]).includes(activeAthlete.sport);
  const [displayName, setDisplayName] = useState(activeAthlete?.displayName ?? '');
  const [sportChoice, setSportChoice] = useState<string | null>(
    activeAthlete?.sport ? (knownSport ? activeAthlete.sport : OTHER) : null,
  );
  const [otherSport, setOtherSport] = useState(knownSport ? '' : (activeAthlete?.sport ?? ''));
  const [position, setPosition] = useState(activeAthlete?.position ?? '');
  const [level, setLevel] = useState<CompetitiveLevel | null>(activeAthlete?.level ?? null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Commitment
  const [signedName, setSignedName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sport = sportChoice === OTHER ? otherSport.trim() : (sportChoice ?? '');
  const firstName = displayName.trim() || activeAthlete?.displayName || '';

  function continueFromProfile() {
    if (!displayName.trim()) return setProfileError('Enter your first name or nickname.');
    if (!sport) return setProfileError(sportChoice === OTHER ? 'Type your sport.' : 'Choose your sport.');
    setProfileError(null);
    setStep('commitment');
  }

  function sign() {
    if (!user || !account) return;
    setBusy(true);
    setError(null);
    try {
      completeOnboarding(
        user.uid,
        account,
        activeAthlete,
        { displayName, sport, position, level: level ?? undefined, commitmentSignedName: signedName },
        () => setError('We couldn’t save your profile. Check your connection and try again.'),
      );
      // The layout moves to Home as soon as the profile shows onboarding complete.
    } catch {
      setError('We couldn’t save your profile. Please try again.');
      setBusy(false);
    }
  }

  if (step === 'welcome') {
    return (
      <Screen footer={<Button label="Let’s get started" onPress={() => setStep('profile')} />}>
        <WelcomeContent name={activeAthlete?.displayName} />
      </Screen>
    );
  }

  if (step === 'profile') {
    return (
      <Screen
        footer={
          <>
            {profileError ? (
              <AppText variant="bodySmall" color="error" accessibilityLiveRegion="polite">
                {profileError}
              </AppText>
            ) : null}
            <Button label="Continue" onPress={continueFromProfile} />
            <Button label="Back" variant="ghost" onPress={() => setStep('welcome')} />
          </>
        }
      >
        <AppText variant="h1">About you</AppText>
        <TextField
          label="First name or nickname"
          value={displayName}
          onChangeText={setDisplayName}
          maxLength={CHILD_PROFILE_LIMITS.displayNameMax}
          autoCapitalize="words"
        />
        <ChoiceChips label="Sport" options={sportOptions} value={sportChoice} onChange={setSportChoice} />
        {sportChoice === OTHER ? (
          <TextField
            label="Your sport"
            value={otherSport}
            onChangeText={setOtherSport}
            maxLength={CHILD_PROFILE_LIMITS.sportMax}
            autoCapitalize="words"
          />
        ) : null}
        <TextField
          label="Position or role (optional)"
          value={position}
          onChangeText={setPosition}
          maxLength={60}
          autoCapitalize="words"
          placeholder="Goalkeeper, pitcher, singles…"
        />
        <ChoiceChips label="Level (optional)" options={LEVELS} value={level} onChange={setLevel} allowClear />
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
          <Button label="I commit" onPress={sign} loading={busy} disabled={signedName.trim().length < 2} />
          <Button label="Back" variant="ghost" onPress={() => setStep('profile')} disabled={busy} />
        </>
      }
    >
      <CommitmentText />
      <TextField
        label="Type your name to sign"
        value={signedName}
        onChangeText={setSignedName}
        maxLength={80}
        autoCapitalize="words"
        autoCorrect={false}
        placeholder={firstName}
        hint="Your commitment to yourself. You can reread it any time from Home."
      />
    </Screen>
  );
}

function WelcomeContent({ name }: { name?: string }) {
  const { colors, radii, spacing } = useTheme();
  const card = { gap: spacing.xs, padding: spacing.lg, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface };
  return (
    <>
      <AppText variant="h1">{name ? `Welcome, ${name}` : 'Welcome to OPS Mindset'}</AppText>
      <AppText color="textSecondary">{PILLARS_INTRO}</AppText>
      <View style={{ gap: spacing.sm }}>
        {PILLARS.map((p, i) => (
          <View key={p.key} style={[card, p.key === 'mental' && { borderColor: colors.primary, borderWidth: 2 }]}>
            <AppText variant="h3">
              {i + 1}. {p.title}
            </AppText>
            <AppText variant="bodySmall" color="textSecondary">
              {p.body}
            </AppText>
          </View>
        ))}
      </View>
      <AppText variant="h2">How you’ll train</AppText>
      <AppText color="textSecondary">{AAR_INTRO}</AppText>
      <View style={{ gap: spacing.sm }}>
        {AAR.map((a) => (
          <View key={a.key} style={card}>
            <AppText variant="h3">{a.title}</AppText>
            <AppText variant="bodySmall" color="textSecondary">
              {a.body}
            </AppText>
          </View>
        ))}
      </View>
      <AppText color="textSecondary">{CONSISTENCY_NOTE}</AppText>
      <AppText variant="caption" color="textMuted">
        {DISCLAIMER}
      </AppText>
    </>
  );
}
