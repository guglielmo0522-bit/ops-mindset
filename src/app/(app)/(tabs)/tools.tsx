import { router, type Href } from 'expo-router';
import { View } from 'react-native';

import { IconRow, Screen, ScreenHeader } from '@/components';
import type { ExerciseId } from '@/content/exercises';
import { TOOLS } from '@/content/tools';
import { useTheme } from '@/theme';

/** Tools built so far open their own screens; the rest show the exercise overview until they're built. */
const BUILT: Partial<Record<ExerciseId, Href>> = {
  'performance-goals': '/goals',
  'keeps-tweaks': '/reflections',
  'confidence-bank': '/bank',
  'focus-refocus': '/refocus',
  'pregame-routine': '/pregame',
};

function openTool(id: ExerciseId) {
  const href = BUILT[id];
  if (href) router.push(href);
  else router.push({ pathname: '/tool/[id]', params: { id } });
}

/** Tools: the core mental-training tools, each built on one of the book's exercises. */
export default function Tools() {
  const { spacing } = useTheme();
  return (
    <Screen edges={['top']}>
      <ScreenHeader title="Tools" subtitle="Your core mental training tools." />
      <View style={{ gap: spacing.sm }}>
        {TOOLS.map((t) => (
          <IconRow
            key={t.exercise}
            icon={t.icon}
            title={t.title}
            subtitle={t.subtitle}
            onPress={() => openTool(t.exercise)}
          />
        ))}
      </View>
    </Screen>
  );
}
