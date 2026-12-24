import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, Screen, ScreenHeader } from '@/components';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { watchBank, watchDrainers } from '@/services/bank';
import { gradients, palette, useTheme } from '@/theme';
import type { BankEntryDoc, DrainerDoc, WithId } from '@/types';
import { withdrawalFor } from '@/utils/bank';

/**
 * Make a Withdrawal (Ch. 6): pick what's draining you and your answer to it appears straight away.
 * Reads only from the device's copy, so it works with no signal.
 */
export default function Withdraw() {
  const { spacing } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const [entries, setEntries] = useState<WithId<BankEntryDoc>[] | null>(null);
  const [drainers, setDrainers] = useState<WithId<DrainerDoc>[]>([]);
  const [picked, setPicked] = useState<WithId<DrainerDoc> | 'any' | null>(null);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchBank(athleteId, setEntries) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchDrainers(athleteId, setDrainers) : undefined), [athleteId]);
  if (!athleteId || !entries) return <Screen>{null}</Screen>;

  if (picked) {
    const w = withdrawalFor(picked === 'any' ? null : picked, entries);
    return (
      <Screen
        footer={
          <>
            <Button label="I’ve got this" onPress={() => router.back()} />
            <Button label="Pick another" variant="ghost" onPress={() => setPicked(null)} />
          </>
        }
      >
        {picked !== 'any' ? (
          <AppText variant="bodySmall" color="textMuted">
            When I think: {picked.text}
          </AppText>
        ) : null}
        {w.statements.map((s) => (
          <Card key={s.id} gradient={gradients.hero}>
            <AppText variant="label" style={{ color: palette.orange }}>
              Remember
            </AppText>
            <AppText variant="h2" style={{ color: palette.white }}>
              “{s.text}”
            </AppText>
          </Card>
        ))}
        <AppText variant="h3">Your evidence</AppText>
        <View style={{ gap: spacing.sm }}>
          {w.evidence.map((e) => (
            <Card key={e.id}>
              <AppText variant="bodyStrong">{e.text}</AppText>
            </Card>
          ))}
        </View>
        {w.statements.length + w.evidence.length === 0 ? (
          <AppText color="textSecondary">Nothing paired yet. Add evidence to this drainer in My Confidence Drainers.</AppText>
        ) : null}
      </Screen>
    );
  }

  return (
    <Screen footer={<Button label="Back" variant="ghost" onPress={() => router.back()} />}>
      <ScreenHeader title="Make a Withdrawal" subtitle="What’s draining your confidence right now?" icon="trophy" />
      <View style={{ gap: spacing.sm }}>
        {drainers.map((d) => (
          <Button key={d.id} label={d.text} variant="outline" onPress={() => setPicked(d)} />
        ))}
        <Button label="Just remind me of my evidence" variant="secondary" onPress={() => setPicked('any')} />
      </View>
      {drainers.length === 0 ? (
        <AppText variant="bodySmall" color="textMuted">
          Tip: list your Confidence Drainers and pair each with a statement, so the right answer comes up here.
        </AppText>
      ) : null}
    </Screen>
  );
}
