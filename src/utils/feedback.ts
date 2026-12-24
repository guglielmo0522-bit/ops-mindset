import * as Haptics from 'expo-haptics';

/**
 * Touch feedback for the game layer. Fire-and-forget: a device without haptics, or with them turned off in the
 * phone's settings, simply feels nothing.
 */
export const feedback = {
  /** A step, a tick, a toggle. */
  tap: () => Haptics.selectionAsync().catch(() => undefined),
  /** Something landed: a reset cue, a save. */
  impact: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined),
  /** A milestone: level-up, streak, goal reached. */
  success: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined),
};
