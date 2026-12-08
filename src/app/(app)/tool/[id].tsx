import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { AppText, Button, Card, HeroCard, Screen, ScreenHeader } from '@/components';
import { EXERCISES, type ExerciseId } from '@/content/exercises';
import { sportExample } from '@/content/sportExamples';
import { toolFor } from '@/content/tools';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { palette, useTheme } from '@/theme';

/**
 * Tool overview: what the exercise is, its AAR, its steps and the commitment.
 * The interactive exercise screens arrive in Phase 3; this shows the drafted content now.
 */
export default function ToolScreen() {
  const { spacing } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { activeAthlete } = useActiveAthlete();
  const exercise = EXERCISES.find((e) => e.id === (id as ExerciseId));
  if (!exercise) {
    return (
      <Screen footer={<Button label="Back" variant="ghost" onPress={() => router.back()} />}>
        <AppText>This tool isn’t available.</AppText>
      </Screen>
    );
  }
  const tool = toolFor(exercise.id);
  const commit = exercise.steps.at(-1);
  const sport = activeAthlete?.sport ?? '';
  const example = sportExample(sport);
  const sportLine =
    exercise.feature === 'goals'
      ? `Performance goals: ${example.performanceGoals.items.join(', ')}`
      : exercise.feature === 'confidence'
        ? `A Confidence Bank deposit: “${example.deposit.text}”`
        : exercise.feature === 'reflection'
          ? `Keep: “${example.keep.text}” Tweak: “${example.tweak.text}”`
          : null;

  return (
    <Screen
      footer={
        <>
          <Button label="Start · coming in the next update" disabled />
          <Button label="Back" variant="ghost" onPress={() => router.back()} />
        </>
      }
    >
      <ScreenHeader title={tool.title} subtitle={tool.subtitle} icon={tool.icon} />
      <HeroCard eyebrow={`Chapter ${exercise.chapter}`} title={exercise.title} body={exercise.summary.text} icon={tool.icon} />

      <Card>
        <AppText variant="label" style={{ color: palette.orange }}>
          Awareness → Action → Reaction
        </AppText>
        {(['awareness', 'action', 'reaction'] as const).map((k) => (
          <AppText key={k}>
            <AppText variant="bodyStrong">{k[0].toUpperCase() + k.slice(1)}: </AppText>
            {exercise.aar[k].text}
          </AppText>
        ))}
      </Card>

      <AppText variant="h2">What you’ll do</AppText>
      <View style={{ gap: spacing.sm }}>
        {exercise.steps.map((s, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
            <View
              style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: palette.orange, alignItems: 'center', justifyContent: 'center' }}
            >
              <AppText variant="label" style={{ color: palette.navy }}>
                {i + 1}
              </AppText>
            </View>
            <AppText style={{ flex: 1, paddingTop: 2 }}>{s.title}</AppText>
          </View>
        ))}
      </View>

      {sportLine ? (
        <Card>
          <AppText variant="label" color="textMuted">
            Example{sport ? ` for ${sport}` : ''}
          </AppText>
          <AppText>{sportLine}</AppText>
        </Card>
      ) : null}

      {commit?.kind === 'commit' ? (
        <Card>
          <AppText variant="label" style={{ color: palette.orange }}>
            Your commitment
          </AppText>
          <AppText>{commit.statement.text}</AppText>
        </Card>
      ) : null}
    </Screen>
  );
}
