import { Redirect, router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, ChoiceChips, Screen } from '@/components';
import { CUES } from '@/content/cues';
import { useSaved } from '@/hooks/useSaved';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { watchBank } from '@/services/bank';
import { watchGoals } from '@/services/goals';
import { markRoutineRun, watchRoutine } from '@/services/routine';
import { gradients, palette, useTheme } from '@/theme';
import type { BankEntryDoc, GoalDoc, RoutineDoc, RoutinePhaseKey, WarmupTool, WithId } from '@/types';
import { activeGoals } from '@/utils/goals';
import { PHASES, phasesToRun, WARMUP_TOOLS } from '@/utils/routine';

/**
 * Guided run-through of the pre-game routine (Ch. 8). The athlete picks where they are; each tool does its job
 * on screen: statements, Bank evidence, breathing, goals. Works offline.
 */
export default function RunRoutine() {
  const { spacing } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const saved = useSaved();
  const [routine, setRoutine] = useState<RoutineDoc | null | undefined>(undefined);
  const [entries, setEntries] = useState<WithId<BankEntryDoc>[]>([]);
  const [goals, setGoals] = useState<WithId<GoalDoc>[]>([]);
  const [phase, setPhase] = useState<RoutinePhaseKey | null>(null);
  const [finished, setFinished] = useState(false);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchRoutine(athleteId, setRoutine) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchBank(athleteId, setEntries) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchGoals(athleteId, setGoals) : undefined), [athleteId]);
  if (!athleteId || routine === undefined) return <Screen>{null}</Screen>;
  if (!routine) return <Redirect href="/pregame/edit" />;

  const order = phasesToRun(routine);
  const options = PHASES.filter((p) => order.includes(p.key)).map((p) => ({ value: p.key, label: p.short }));

  if (finished) {
    return (
      <Screen
        footer={
          <>
            <Button label="Go to Game mode" onPress={() => router.replace({ pathname: '/session/[mode]', params: { mode: 'game' } })} />
            <Button label="Done" variant="ghost" onPress={() => router.back()} />
          </>
        }
      >
        <Card gradient={gradients.game}>
          <AppText variant="label" style={{ color: palette.orange }}>
            Mind warmed up
          </AppText>
          <AppText variant="display" style={{ color: palette.white }}>
            You’re ready
          </AppText>
          <AppText style={{ color: palette.textOnDarkSecondary }}>{CUES.gameDay[1].text}</AppText>
        </Card>
      </Screen>
    );
  }

  if (!phase) {
    const unhelpful = routine.thoughts.filter((t) => !t.helpful);
    return (
      <Screen footer={<Button label="Back" variant="ghost" onPress={() => router.back()} />}>
        <AppText variant="h1">Where are you right now?</AppText>
        <ChoiceChips label="Start from" options={options} value={null} onChange={(v) => v && setPhase(v)} />
        {unhelpful.length ? (
          <Card>
            <AppText variant="label" color="textMuted">
              These thoughts may show up. You have a plan for them.
            </AppText>
            {unhelpful.map((t) => (
              <AppText key={t.text} color="textSecondary">
                • {t.text}
              </AppText>
            ))}
          </Card>
        ) : null}
      </Screen>
    );
  }

  const meta = PHASES.find((p) => p.key === phase)!;
  const next = order[order.indexOf(phase) + 1];
  const note = routine.phaseNotes?.[phase];

  return (
    <Screen
      footer={
        <>
          <Button
            label={next ? `Next: ${PHASES.find((p) => p.key === next)!.short}` : 'Finish warm-up'}
            onPress={() => {
              if (next) setPhase(next);
              else {
                markRoutineRun(athleteId);
                saved('Warm-up done', 'warmUp');
                setFinished(true);
              }
            }}
          />
          <Button label="Stop" variant="ghost" onPress={() => router.back()} />
        </>
      }
    >
      <AppText variant="label" style={{ color: palette.orange }}>
        {meta.title}
      </AppText>
      {note ? <AppText variant="h3">{note}</AppText> : null}
      <View style={{ gap: spacing.md }}>
        {(routine.phases[phase] ?? []).map((s) => (
          <ToolCard key={s.tool} tool={s.tool} entries={entries} goals={activeGoals(goals)} />
        ))}
      </View>
    </Screen>
  );
}

function ToolCard({ tool, entries, goals }: { tool: WarmupTool; entries: WithId<BankEntryDoc>[]; goals: WithId<GoalDoc>[] }) {
  const title = WARMUP_TOOLS.find((t) => t.key === tool)?.title ?? tool;
  const statements = entries.filter((e) => e.category === 'statement').map((e) => e.text);
  const evidence = entries.filter((e) => e.category !== 'statement').slice(-3);

  let body: ReactNode;
  switch (tool) {
    case 'confidence_statements':
      body = (statements.length ? statements : CUES.confidence.map((c) => c.text)).map((t) => (
        <AppText key={t} variant="h3" style={{ color: palette.orange }}>
          “{t}”
        </AppText>
      ));
      break;
    case 'bank_review':
      body = evidence.length ? (
        evidence.map((e) => <AppText key={e.id}>• {e.text}</AppText>)
      ) : (
        <>
          <AppText color="textSecondary">Your Confidence Bank is empty.</AppText>
          <Button label="Make a deposit" variant="ghost" onPress={() => router.push('/bank')} />
        </>
      );
      break;
    case 'breathing':
      body = <AppText>Breathe in for 4, hold for 4, out for 6. Three times. Let your shoulders drop on every breath out.</AppText>;
      break;
    case 'music':
      body = <AppText>Put on the music that gets you focused and energized.</AppText>;
      break;
    case 'process_goals':
      body = goals.length ? (
        goals.map((g) => <AppText key={g.id}>• {g.goalText}</AppText>)
      ) : (
        <>
          <AppText color="textSecondary">Pick one or two things you’ll do today that you control.</AppText>
          <Button label="Set a goal" variant="ghost" onPress={() => router.push('/goals/new')} />
        </>
      );
      break;
    default:
      body = null;
  }

  return (
    <Card>
      <AppText variant="label" color="textMuted">
        {title}
      </AppText>
      {body}
    </Card>
  );
}
