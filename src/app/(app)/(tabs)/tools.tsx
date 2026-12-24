import { router } from 'expo-router';
import { View } from 'react-native';

import { IconRow, Screen, ScreenHeader } from '@/components';
import { TOOLS } from '@/content/tools';
import { useTheme } from '@/theme';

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
            onPress={() =>
              t.exercise === 'performance-goals'
                ? router.push('/goals')
                : t.exercise === 'keeps-tweaks'
                  ? router.push('/reflections')
                  : router.push({ pathname: '/tool/[id]', params: { id: t.exercise } })
            }
          />
        ))}
      </View>
    </Screen>
  );
}
