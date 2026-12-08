import { View } from 'react-native';

import { COMMITMENT } from '@/content/commitment';
import { useTheme } from '@/theme';

import { AppText } from './AppText';

/** The Mental Game Commitment, for signing in onboarding and rereading from Home. */
export function CommitmentText() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.lg }}>
      <View>
        <AppText variant="h1">{COMMITMENT.title}</AppText>
        <AppText color="textSecondary">{COMMITMENT.subtitle}</AppText>
      </View>
      {COMMITMENT.sections.map((s, i) => (
        <View key={i} style={{ gap: spacing.xs }}>
          {s.heading ? <AppText variant="h3">{s.heading}</AppText> : null}
          <AppText>{s.body}</AppText>
        </View>
      ))}
    </View>
  );
}
