import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, ChoiceChips, Screen, ScreenHeader, TextField, Vault } from '@/components';
import { useSaved } from '@/hooks/useSaved';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { addBankEntry, deleteBankEntry, watchBank } from '@/services/bank';
import { minTouchTarget, useTheme } from '@/theme';
import type { BankCategory, BankEntryDoc, WithId } from '@/types';
import { BANK_CATEGORIES, BANK_LIMITS, entriesIn } from '@/utils/bank';
import { cleanGoalText } from '@/utils/goals';

type Filter = BankCategory | 'all';
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'strength', label: 'Strengths' },
  { value: 'accomplishment', label: 'Wins' },
  { value: 'feedback', label: 'Feedback' },
  { value: 'challenge_overcome', label: 'Comebacks' },
  { value: 'statement', label: 'Statements' },
];
const CATEGORY_CHIPS = FILTERS.filter((f): f is { value: BankCategory; label: string } => f.value !== 'all');

/**
 * Confidence Bank (PLAN.md feature D, Ch. 6), decluttered (UX review 3): the vault and Make a Withdrawal on top,
 * one deposit list with category filters, and a single "+ Deposit".
 */
export default function Bank() {
  const { spacing, colors } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const saved = useSaved();
  const [entries, setEntries] = useState<WithId<BankEntryDoc>[] | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [adding, setAdding] = useState(false);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchBank(athleteId, setEntries) : undefined), [athleteId]);
  if (!athleteId || !entries) return <Screen>{null}</Screen>;

  const shown = filter === 'all' ? entries : entriesIn(entries, filter);

  function remove(e: WithId<BankEntryDoc>) {
    Alert.alert('Remove this deposit?', e.text, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => deleteBankEntry(athleteId!, e.id) },
    ]);
  }

  return (
    <Screen footer={<Button label="Back" variant="ghost" onPress={() => router.back()} />}>
      <ScreenHeader title="Confidence Bank" icon="trophy" />
      <Vault deposits={entries.length} />
      {entries.length > 0 ? (
        <Button label="Make a Withdrawal" onPress={() => router.push('/bank/withdraw')} />
      ) : (
        <AppText variant="bodySmall" color="textMuted" center>
          Make your first deposit. Then, when doubt shows up, withdraw your evidence.
        </AppText>
      )}

      {adding ? (
        <DepositForm
          onCancel={() => setAdding(false)}
          onSave={(category, text) => {
            addBankEntry(athleteId, category, text);
            saved('Deposit added', 'deposit');
            setAdding(false);
          }}
        />
      ) : (
        <Button label="+ Deposit" variant="secondary" onPress={() => setAdding(true)} />
      )}

      {entries.length > 0 ? (
        <>
          <ChoiceChips label="Show" options={FILTERS} value={filter} onChange={(v) => setFilter(v ?? 'all')} />
          <View style={{ gap: spacing.sm }}>
            {shown.map((e) => (
              <View key={e.id} style={[styles.row, { gap: spacing.sm, paddingVertical: spacing.xs, borderBottomColor: colors.border }]}>
                <AppText style={styles.flex}>{e.text}</AppText>
                <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${e.text}`} onPress={() => remove(e)} style={styles.remove} hitSlop={6}>
                  <Ionicons name="close" size={18} color={colors.textMuted} />
                </Pressable>
              </View>
            ))}
            {shown.length === 0 ? (
              <AppText variant="bodySmall" color="textMuted">
                Nothing here yet.
              </AppText>
            ) : null}
          </View>
        </>
      ) : null}

      <Pressable accessibilityRole="button" onPress={() => router.push('/bank/drainers')} style={[styles.link, { gap: spacing.xs }]}>
        <Ionicons name="trending-down" size={16} color={colors.link} />
        <AppText variant="bodyStrong" color="link">
          My Confidence Drainers
        </AppText>
      </Pressable>
    </Screen>
  );
}

function DepositForm({ onSave, onCancel }: { onSave: (category: BankCategory, text: string) => void; onCancel: () => void }) {
  const { spacing } = useTheme();
  const [category, setCategory] = useState<BankCategory | null>(null);
  const [text, setText] = useState('');
  const meta = BANK_CATEGORIES.find((c) => c.key === category);
  const clean = cleanGoalText(text, BANK_LIMITS.textMax);

  return (
    <Card>
      <ChoiceChips label="What kind of evidence?" options={CATEGORY_CHIPS} value={category} onChange={setCategory} />
      {category ? (
        <TextField
          label={meta?.title ?? 'Deposit'}
          value={text}
          onChangeText={setText}
          maxLength={BANK_LIMITS.textMax}
          multiline
          autoFocus
          placeholder={meta?.placeholder}
        />
      ) : null}
      <View style={[styles.rowPlain, { gap: spacing.sm }]}>
        <View style={styles.flex}>
          <Button label="Add" onPress={() => category && clean && onSave(category, clean)} disabled={!category || !clean} />
        </View>
        <View style={styles.flex}>
          <Button label="Cancel" variant="ghost" onPress={onCancel} />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', borderBottomWidth: StyleSheet.hairlineWidth },
  rowPlain: { flexDirection: 'row' },
  flex: { flex: 1 },
  remove: { minWidth: minTouchTarget - 12, minHeight: minTouchTarget - 12, alignItems: 'flex-end' },
  link: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: minTouchTarget },
});
