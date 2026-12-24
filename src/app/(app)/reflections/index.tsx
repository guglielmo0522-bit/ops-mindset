import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, Screen, ScreenHeader } from '@/components';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { watchReflections } from '@/services/reflections';
import { useTheme } from '@/theme';
import type { ReflectionDoc, WithId } from '@/types';
import { addDays, toLocalDate } from '@/utils/dates';
import { gameDateLabel, reflectionStage } from '@/utils/reflections';

const STAGE_TEXT = {
  needs_reflection: { label: 'Ready to reflect', action: 'Write Keeps & Tweaks' },
  needs_follow_up: { label: 'Follow up after your next practice', action: 'Follow up' },
  done: { label: 'Complete', action: 'View' },
} as const;

/** Post-Game Analysis (PLAN.md feature G, Ch. 9): every game's check-in, reflection and follow-up. */
export default function Reflections() {
  const { spacing } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const [list, setList] = useState<WithId<ReflectionDoc>[] | null>(null);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchReflections(athleteId, setList) : undefined), [athleteId]);
  if (!athleteId || !list) return <Screen>{null}</Screen>;

  const today = toLocalDate();
  const yesterday = addDays(today, -1);

  return (
    <Screen
      footer={
        <>
          <Button label="After a game: quick check-in" onPress={() => router.push('/reflections/check-in')} />
          <Button label="Back" variant="ghost" onPress={() => router.back()} />
        </>
      }
    >
      <ScreenHeader title="Post-Game Analysis" subtitle="Keeps, Tweaks and your next goals." icon="clipboard" />
      {list.length === 0 ? (
        <Card>
          <AppText variant="h3">After your next game</AppText>
          <AppText color="textSecondary">
            Do a quick check-in on how you feel. Later, once the emotions settle, look at what to keep and what to tweak.
          </AppText>
        </Card>
      ) : (
        <View style={{ gap: spacing.md }}>
          {list.map((r) => {
            const stage = reflectionStage(r);
            return (
              <Card
                key={r.id}
                onPress={() => router.push({ pathname: '/reflections/[id]', params: { id: r.id } })}
                accessibilityLabel={`${gameDateLabel(r.gameDate, today, yesterday)} game. ${STAGE_TEXT[stage].label}`}
              >
                <AppText variant="label" color="textMuted">
                  {gameDateLabel(r.gameDate, today, yesterday)} · {STAGE_TEXT[stage].label}
                </AppText>
                {r.quickCheckIn?.emotions.length ? <AppText color="textSecondary">Felt: {r.quickCheckIn.emotions.join(', ')}</AppText> : null}
                {r.keeps.length ? (
                  <AppText>
                    {r.keeps.length} {r.keeps.length === 1 ? 'Keep' : 'Keeps'} · {r.tweaks.length} {r.tweaks.length === 1 ? 'Tweak' : 'Tweaks'}
                  </AppText>
                ) : null}
                <AppText variant="bodyStrong" color="link">
                  {STAGE_TEXT[stage].action} →
                </AppText>
              </Card>
            );
          })}
        </View>
      )}
    </Screen>
  );
}
