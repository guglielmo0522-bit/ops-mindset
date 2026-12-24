import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText, Card, IconRow, Screen, ScreenHeader } from '@/components';
import { CHALLENGES } from '@/content/challenges';
import { CUES } from '@/content/cues';
import { exerciseById } from '@/content/exercises';
import { MINDSET_TOOL } from '@/content/tools';
import { gradients, palette, useTheme } from '@/theme';

/** Train: Practice vs Game mode (feature B) and the six Commitment Challenges. */
export default function Train() {
  const { spacing } = useTheme();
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
      <AppText color="textSecondary">One-week challenges. Each unlocks after its exercise.</AppText>
      <View style={{ gap: spacing.sm }}>
        {CHALLENGES.map((c) => (
          <IconRow
            key={c.id}
            icon="ribbon"
            title={c.title}
            subtitle={`Unlocks after ${exerciseById(c.exercise).title}`}
            trailing="lock"
          />
        ))}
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
