import type { SessionModeKey } from '@/types';

import { ChoiceChips } from './ChoiceChips';
import { TextField } from './TextField';

export interface MindsetAnswers {
  used: 'yes' | 'partly' | 'no' | null;
  switched: 'yes' | 'no' | null;
  trigger: string;
  nextTime: string;
  refocusUsed: 'yes' | 'no' | null;
  refocusWorked: 'yes' | 'no' | null;
}

export const EMPTY_MINDSET_ANSWERS: MindsetAnswers = {
  used: null,
  switched: null,
  trigger: '',
  nextTime: '',
  refocusUsed: null,
  refocusWorked: null,
};

const YES_PARTLY_NO = [
  { value: 'yes', label: 'Yes' },
  { value: 'partly', label: 'Partly' },
  { value: 'no', label: 'No' },
] as const;
const YES_NO = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
] as const;

/**
 * The mindset check (Ch. 7) and refocus log (Ch. 5): straight after practice, or in the next-day reflection after a game.
 */
export function MindsetCheckFields({ mode, value, onChange }: { mode: SessionModeKey; value: MindsetAnswers; onChange: (v: MindsetAnswers) => void }) {
  const set = <K extends keyof MindsetAnswers>(key: K, v: MindsetAnswers[K]) => onChange({ ...value, [key]: v });
  const right = mode === 'practice' ? 'Training Mindset' : 'Game-Day Mindset';
  const other = mode === 'practice' ? 'Game-Day Mindset' : 'Training Mindset';
  return (
    <>
      <ChoiceChips label={`Did I use my ${right}?`} options={YES_PARTLY_NO} value={value.used} onChange={(v) => set('used', v)} />
      <ChoiceChips label={`Did I slip into my ${other}?`} options={YES_NO} value={value.switched} onChange={(v) => set('switched', v)} />
      {value.switched === 'yes' ? (
        <TextField label="What triggered it?" value={value.trigger} onChangeText={(v) => set('trigger', v)} maxLength={200} placeholder="A mistake, a bad call, the score…" />
      ) : null}
      <ChoiceChips label="Did I use my refocus technique?" options={YES_NO} value={value.refocusUsed} onChange={(v) => set('refocusUsed', v)} />
      {value.refocusUsed === 'yes' ? (
        <ChoiceChips label="Did it work?" options={YES_NO} value={value.refocusWorked} onChange={(v) => set('refocusWorked', v)} />
      ) : null}
      <TextField label="What will I do next time?" value={value.nextTime} onChangeText={(v) => set('nextTime', v)} maxLength={200} multiline placeholder="Use my cue word and reset." />
    </>
  );
}
