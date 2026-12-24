import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, IconRow, Screen, ScreenHeader, TextField, Vault } from '@/components';
import { useSaved } from '@/hooks/useSaved';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { addBankEntry, deleteBankEntry, watchBank } from '@/services/bank';
import { minTouchTarget, palette, useTheme } from '@/theme';
import type { BankCategory, BankEntryDoc, WithId } from '@/types';
import { BANK_CATEGORIES, BANK_LIMITS, entriesIn } from '@/utils/bank';
import { cleanGoalText } from '@/utils/goals';

/** Confidence Bank (PLAN.md feature D, Ch. 6): deposits by category, Drainers, and Make a Withdrawal. */
export default function Bank() {
  const { spacing } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const [entries, setEntries] = useState<WithId<BankEntryDoc>[] | null>(null);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchBank(athleteId, setEntries) : undefined), [athleteId]);
  if (!athleteId || !entries) return <Screen>{null}</Screen>;

  return (
    <Screen footer={<Button label="Back" variant="ghost" onPress={() => router.back()} />}>
      <ScreenHeader title="Confidence Bank" subtitle="Your record of evidence, growth and belief." icon="trophy" />
      <Vault deposits={entries.length} />
      <Button label="Make a Withdrawal" onPress={() => router.push('/bank/withdraw')} disabled={entries.length === 0} />
      <IconRow icon="trending-down" title="My Confidence Drainers" subtitle="What makes you doubt yourself, and your answer to it" onPress={() => router.push('/bank/drainers')} />
      <AppText color="textSecondary">
        The number one source of confidence is practice and preparation. Deposit real evidence here, then draw on it when
        doubt shows up.
      </AppText>
      <View style={{ gap: spacing.md }}>
        {BANK_CATEGORIES.map((c) => (
          <CategoryCard key={c.key} athleteId={athleteId} category={c.key} title={c.title} placeholder={c.placeholder} entries={entriesIn(entries, c.key)} />
        ))}
      </View>
    </Screen>
  );
}

function CategoryCard(props: { athleteId: string; category: BankCategory; title: string; placeholder: string; entries: WithId<BankEntryDoc>[] }) {
  const { athleteId, category, entries } = props;
  const { spacing, colors } = useTheme();
  const saved = useSaved();
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');
  const full = entries.length >= BANK_LIMITS.entriesPerCategoryMax;

  function add() {
    const clean = cleanGoalText(text, BANK_LIMITS.textMax);
    if (!clean) return;
    addBankEntry(athleteId, category, clean);
    saved('Deposit added', 'deposit');
    setText('');
    setAdding(false);
  }

  function remove(e: WithId<BankEntryDoc>) {
    Alert.alert('Remove this entry?', e.text, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => deleteBankEntry(athleteId, e.id) },
    ]);
  }

  return (
    <Card>
      <AppText variant="label" style={{ color: palette.orange }}>
        {props.title}
      </AppText>
      {entries.map((e) => (
        <View key={e.id} style={[styles.row, { gap: spacing.sm }]}>
          <AppText style={styles.flex}>• {e.text}</AppText>
          <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${e.text}`} onPress={() => remove(e)} style={styles.remove} hitSlop={6}>
            <Ionicons name="close" size={18} color={colors.textMuted} />
          </Pressable>
        </View>
      ))}
      {adding ? (
        <>
          <TextField
            label="New deposit"
            value={text}
            onChangeText={setText}
            maxLength={BANK_LIMITS.textMax}
            multiline
            autoFocus
            placeholder={props.placeholder}
          />
          <View style={[styles.row, { gap: spacing.sm }]}>
            <View style={styles.flex}>
              <Button label="Add" variant="secondary" onPress={add} disabled={!cleanGoalText(text, BANK_LIMITS.textMax)} />
            </View>
            <View style={styles.flex}>
              <Button label="Cancel" variant="ghost" onPress={() => setAdding(false)} />
            </View>
          </View>
        </>
      ) : full ? null : (
        <Button label={entries.length ? '+ Add another' : '+ Add'} variant="ghost" onPress={() => setAdding(true)} />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  flex: { flex: 1 },
  remove: { minWidth: minTouchTarget - 12, minHeight: minTouchTarget - 12, alignItems: 'flex-end' },
});
