import type { RoutineDoc, RoutinePhaseKey, RoutineStep, WarmupTool } from '@/types';

/** Pre-game phases from Ch. 8, in order. */
export const PHASES: readonly { key: RoutinePhaseKey; title: string; short: string }[] = [
  { key: 'day_before', title: 'The day before competition', short: 'Day before' },
  { key: 'on_the_way', title: 'On the way to competition', short: 'On the way' },
  { key: 'thirty_min', title: '30 minutes before competition', short: '30 min before' },
  { key: 'immediately', title: 'Immediately before competing', short: 'Right before' },
];

/** Warm-up tools from the book (Ch. 8). Visualization arrives with OPS Pro audio, so it isn't offered in v1.0. */
export const WARMUP_TOOLS: readonly { key: Exclude<WarmupTool, 'visualization'>; title: string; short: string }[] = [
  { key: 'confidence_statements', title: 'Positive self-talk or confidence statements', short: 'Confidence statements' },
  { key: 'bank_review', title: 'Reviewing your Confidence Bank', short: 'Confidence Bank' },
  { key: 'breathing', title: 'Deep breathing to manage nerves', short: 'Deep breathing' },
  { key: 'music', title: 'Music that helps you feel focused and energized', short: 'Music' },
  { key: 'process_goals', title: 'Setting process goals for the competition', short: 'Process goals' },
];

export const ROUTINE_LIMITS = { thoughtMax: 120, thoughtsMax: 6, noteMax: 120 } as const;

export function emptyPhases(): Record<RoutinePhaseKey, RoutineStep[]> {
  return { day_before: [], on_the_way: [], thirty_min: [], immediately: [] };
}

export function toolsIn(routine: Pick<RoutineDoc, 'phases'>, phase: RoutinePhaseKey): WarmupTool[] {
  return (routine.phases[phase] ?? []).map((s) => s.tool);
}

/** Toggles a tool in a phase, keeping the book's tool order. */
export function toggleTool(phases: Record<RoutinePhaseKey, RoutineStep[]>, phase: RoutinePhaseKey, tool: WarmupTool): Record<RoutinePhaseKey, RoutineStep[]> {
  const has = phases[phase].some((s) => s.tool === tool);
  const next = has ? phases[phase].filter((s) => s.tool !== tool) : [...phases[phase], { tool }];
  const order = WARMUP_TOOLS.map((t) => t.key as WarmupTool);
  next.sort((a, b) => order.indexOf(a.tool) - order.indexOf(b.tool));
  return { ...phases, [phase]: next };
}

/** Phases that have something to do, for the run-through. */
export function phasesToRun(routine: Pick<RoutineDoc, 'phases' | 'phaseNotes'>): RoutinePhaseKey[] {
  return PHASES.map((p) => p.key).filter((k) => (routine.phases[k]?.length ?? 0) > 0 || !!routine.phaseNotes?.[k]);
}

export function routineIsEmpty(routine: Pick<RoutineDoc, 'phases' | 'phaseNotes'>): boolean {
  return phasesToRun(routine).length === 0;
}
