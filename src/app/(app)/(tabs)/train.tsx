import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { AppText, Card, IconRow, Screen, ScreenHeader } from '@/components';
import { CHALLENGES } from '@/content/challenges';
import { CUES } from '@/content/cues';
import { MINDSET_TOOL } from '@/content/tools';
import { UNLOCK_HINTS, useChallengeUnlocks } from '@/hooks/useChallengeUnlocks';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { watchChallenges } from '@/services/challenges';
import { gradients, palette, useTheme } from '@/theme';
import type { ChallengeDoc, WithId } from '@/types';
import { challengeState } from '@/utils/challenges';
import { toLocalDate } from '@/utils/dates';

/** Train: Practice vs Game mode (feature B) and the six Commitment Challenges. */
export default function Train() {
  const { spacing } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const athleteId = activeAthlete?.id;
  const unlocks = useChallengeUnlocks(athleteId);
  const [docs, setDocs] = useState<WithId<ChallengeDoc>[]>([]);
  useEffect(() => (athleteId ? watchChallenges(athleteId, setDocs) : undefined), [athleteId]);
  const today = toLocalDate();
  return (
    <Screen edges={['top']}>
      <ScreenHeader title="Train" subtitle="Build your mental game daily." />

      <View style={{ gap: spacing.md }}>
        <ModeCard
          title="Practice"
          subtitle="Training Mindset"
          cue={CUES.training[0].text}
          gradient={gradients.practice}
          accent={palette.white}
          onPress={() => router.push({ pathname: '/session/[mode]', params: { mode: 'practice' } })}
        />
        <ModeCard
          title="Game"
          subtitle="Game-Day Mindset"
          cue={CUES.gameDay[0].text}
          gradient={gradients.game}
          accent={palette.orange}
          onPress={() => router.push({ pathname: '/session/[mode]', params: { mode: 'game' } })}
        />
      </View>

      <IconRow
        icon={MINDSET_TOOL.icon}
        title={MINDSET_TOOL.title}
        subtitle={MINDSET_TOOL.subtitle}
        onPress={() => router.push({ pathname: '/tool/[id]', params: { id: MINDSET_TOOL.exercise } })}
      />

      <AppText variant="h2">Commitment Challenges</AppText>
      <AppText color="textSecondary">One week each. Check in daily to earn the badge.</AppText>
      <View style={{ gap: spacing.sm }}>
        {CHALLENGES.map((c) => {
          const state = challengeState(docs.find((d) => d.id === c.id) ?? null, unlocks[c.exercise], today);
          const subtitle =
            state.kind === 'locked'
              ? `Unlock: ${UNLOCK_HINTS[c.exercise].text.toLowerCase()}`
              : state.kind === 'available'
                ? 'Ready to start'
                : state.kind === 'active'
                  ? `Day ${state.day} of 7${state.checkedInToday ? ' · checked in' : ' · check in today'}`
                  : state.badge
                    ? 'Badge earned'
                    : 'Week finished · try again';
          return (
            <IconRow
              key={c.id}
              icon={state.kind === 'finished' && state.badge ? 'ribbon' : 'flag-outline'}
              title={c.title}
              subtitle={subtitle}
              trailing={state.kind === 'locked' ? 'lock' : 'chevron'}
              onPress={() => router.push({ pathname: '/challenges/[id]', params: { id: c.id } })}
            />
          );
        })}
      </View>
    </Screen>
  );
}

function ModeCard(props: { title: string; subtitle: string; cue: string; gradient: string; accent: string; onPress: () => void }) {
  return (
    <Card gradient={props.gradient} accessibilityLabel={`Start ${props.title} mode`} onPress={props.onPress}>
      <AppText variant="label" style={{ color: props.accent }}>
        {props.subtitle}
      </AppText>
      <AppText variant="display" style={{ color: palette.white }}>
        {props.title}
      </AppText>
      <AppText style={{ color: palette.textOnDarkSecondary }}>“{props.cue}”</AppText>
      <AppText variant="label" style={{ color: props.accent }}>
        Start →
      </AppText>
    </Card>
  );
}
