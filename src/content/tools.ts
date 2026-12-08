import type { ComponentProps } from 'react';
import type Ionicons from '@expo/vector-icons/Ionicons';

import type { ExerciseId } from './exercises';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** The Tools tab (OPS screen preview): one tool per core-loop feature, each built on its exercise. */
export interface Tool {
  exercise: ExerciseId;
  title: string;
  subtitle: string;
  icon: IconName;
}

export const TOOLS: readonly Tool[] = [
  { exercise: 'confidence-bank', title: 'Confidence Bank', subtitle: 'Your record of evidence, growth and belief', icon: 'trophy' },
  { exercise: 'focus-refocus', title: 'Refocus Center', subtitle: 'Reset your mind and get back to the moment', icon: 'locate' },
  { exercise: 'pregame-routine', title: 'Pre-Game Prep', subtitle: 'Get your mind ready to compete', icon: 'play-circle' },
  { exercise: 'keeps-tweaks', title: 'Post-Game Analysis', subtitle: 'Keeps, Tweaks and your next goals', icon: 'clipboard' },
  { exercise: 'performance-goals', title: 'Performance Goals', subtitle: 'Goals you control, in the moment', icon: 'flag' },
];

/** Training vs Game-Day mindset lives on the Train tab. */
export const MINDSET_TOOL: Tool = {
  exercise: 'two-mindsets',
  title: 'Training vs Game-Day Mindset',
  subtitle: 'Train to grow, compete to perform',
  icon: 'swap-horizontal',
};

export const ALL_TOOLS: readonly Tool[] = [...TOOLS, MINDSET_TOOL];

export function toolFor(exercise: ExerciseId): Tool {
  return ALL_TOOLS.find((t) => t.exercise === exercise) ?? MINDSET_TOOL;
}
