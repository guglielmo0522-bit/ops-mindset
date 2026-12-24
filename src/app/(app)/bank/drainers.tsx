import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';

import { AppText, Button, Card, Checkbox, Screen, ScreenHeader, TextField } from '@/components';
import { exerciseById, type ExerciseStep } from '@/content/exercises';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { addBankEntry, deleteDrainer, saveDrainer, updateBankEntry, watchBank, watchDrainers } from '@/services/bank';
import { useToast } from '@/providers/ToastProvider';
import { palette, useTheme } from '@/theme';
import type { BankEntryDoc, DrainerDoc, WithId } from '@/types';
import { BANK_LIMITS } from '@/utils/bank';
import { cleanGoalText } from '@/utils/goals';

type ListStep = Extract<ExerciseStep, { kind: 'list' }>;
type PairsStep = Extract<ExerciseStep, { kind: 'pairs' }>;
const exercise = exerciseById('confidence-bank');
const drainersStep = exercise.steps.find((s): s is ListStep => s.kind === 'list')!;
const statementStep = exercise.steps.find((s): s is PairsStep => s.kind === 'pairs')!;

/**
 * Confidence Drainers (Ch. 6): each drainer is paired with a confidence-building statement and evidence from the
 * Bank, which "Make a Withdrawal" brings up.
 */
export default function Drainers() {
  const { spacing } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const [drainers, setDrainers] = useState<WithId<DrainerDoc>[] | null>(null);
  const [entries, setEntries] = useState<WithId<BankEntryDoc>[]>([]);
  const [editing, setEditing] = useState<WithId<DrainerDoc> | 'new' | null>(null);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchDrainers(athleteId, setDrainers) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchBank(athleteId, setEntries) : undefined), [athleteId]);
  if (!athleteId || !drainers) return <Screen>{null}</Screen>;

  if (editing) {
    return <DrainerForm athleteId={athleteId} drainer={editing === 'new' ? null : editing} entries={entries} onDone={() => setEditing(null)} />;
  }

  const full = drainers.length >= BANK_LIMITS.drainersMax;
  return (
    <Screen
      footer={
        <>
          <Button label="Add a drainer" onPress={() => setEditing('new')} disabled={full} />
          <Button label="Back" variant="ghost" onPress={() => router.back()} />
        </>
      }
    >
      <ScreenHeader title="Confidence Drainers" subtitle="Recognize the doubt, answer it with evidence." icon="trending-down" />
      <AppText color="textSecondary">{drainersStep.prompt.text}</AppText>
      {drainersStep.examples ? (
        <AppText variant="bodySmall" color="textMuted">
          {drainersStep.examples.text}
        </AppText>
      ) : null}
      <View style={{ gap: spacing.md }}>
        {drainers.map((d) => {
          const statement = entries.find((e) => d.pairedBankIds.includes(e.id) && e.category === 'statement');
          const evidence = entries.filter((e) => d.pairedBankIds.includes(e.id) && e.category !== 'statement').length;
          return (
            <Card key={d.id} onPress={() => setEditing(d)} accessibilityLabel={`Edit drainer: ${d.text}`}>
              <AppText variant="bodyStrong">{d.text}</AppText>
              {statement ? <AppText style={{ color: palette.orange }}>“{statement.text}”</AppText> : null}
              <AppText variant="caption" color="textSecondary">
                {evidence} {evidence === 1 ? 'piece' : 'pieces'} of evidence paired · Tap to edit
              </AppText>
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}

function DrainerForm(props: { athleteId: string; drainer: WithId<DrainerDoc> | null; entries: WithId<BankEntryDoc>[]; onDone: () => void }) {
  const { athleteId, drainer, entries } = props;
  const { spacing } = useTheme();
  const toast = useToast();
  const existingStatement = entries.find((e) => drainer?.pairedBankIds.includes(e.id) && e.category === 'statement');
  const [text, setText] = useState(drainer?.text ?? '');
  const [statement, setStatement] = useState(existingStatement?.text ?? '');
  const [evidence, setEvidence] = useState<string[]>(
    drainer ? drainer.pairedBankIds.filter((id) => entries.some((e) => e.id === id && e.category !== 'statement')) : [],
  );
  const evidenceOptions = entries.filter((e) => e.category !== 'statement');
  const cleanText = cleanGoalText(text, BANK_LIMITS.textMax);

  function save() {
    if (!cleanText) return;
    const cleanStatement = cleanGoalText(statement, BANK_LIMITS.textMax);
    // A drainer's statement is also a Bank deposit: edit it in place rather than adding a second one.
    let statementId: string | null = existingStatement?.id ?? null;
    if (cleanStatement && existingStatement && cleanStatement !== existingStatement.text) {
      updateBankEntry(athleteId, existingStatement.id, cleanStatement);
    } else if (cleanStatement && !existingStatement) {
      statementId = addBankEntry(athleteId, 'statement', cleanStatement);
    } else if (!cleanStatement) {
      statementId = null; // Unpaired; the statement stays in the Bank as a deposit
    }
    saveDrainer(athleteId, drainer?.id ?? null, cleanText, [...(statementId ? [statementId] : []), ...evidence]);
    toast({ title: 'Drainer saved' });
    props.onDone();
  }

  function remove() {
    if (!drainer) return;
    Alert.alert('Remove this drainer?', drainer.text, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          deleteDrainer(athleteId, drainer.id);
          props.onDone();
        },
      },
    ]);
  }

  return (
    <Screen
      footer={
        <>
          <Button label="Save" onPress={save} disabled={!cleanText} />
          {drainer ? <Button label="Remove drainer" variant="ghost" onPress={remove} /> : null}
          <Button label="Cancel" variant="ghost" onPress={props.onDone} />
        </>
      }
    >
      <ScreenHeader title={drainer ? 'Edit drainer' : 'New drainer'} icon="trending-down" />
      <TextField
        label="What drains my confidence"
        value={text}
        onChangeText={setText}
        maxLength={BANK_LIMITS.textMax}
        multiline
        placeholder={statementStep.example?.from ?? 'Comparing myself to other players'}
      />
      <AppText color="textSecondary">{statementStep.prompt.text}</AppText>
      <TextField
        label={statementStep.answerLabel}
        value={statement}
        onChangeText={setStatement}
        maxLength={BANK_LIMITS.textMax}
        multiline
        placeholder={statementStep.example?.to}
      />
      <View style={{ gap: spacing.sm }}>
        <AppText variant="label" color="textSecondary">
          Evidence from my Bank
        </AppText>
        {evidenceOptions.length === 0 ? (
          <AppText variant="bodySmall" color="textMuted">
            Add deposits to your Confidence Bank, then pair them here.
          </AppText>
        ) : (
          evidenceOptions.map((e) => (
            <Checkbox
              key={e.id}
              label={e.text}
              checked={evidence.includes(e.id)}
              onChange={(on) => setEvidence(on ? [...evidence, e.id] : evidence.filter((x) => x !== e.id))}
            />
          ))
        )}
      </View>
    </Screen>
  );
}
