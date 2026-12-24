/**
 * Post-game check-in (feature G, Ch. 9). The quick check-in is about emotions only, no analysis.
 * Emotion words written for the app (`source: 'new'`); the book asks athletes to process emotions before evaluating.
 */
export const EMOTIONS = [
  'Proud',
  'Happy',
  'Relieved',
  'Calm',
  'Tired',
  'Nervous',
  'Frustrated',
  'Disappointed',
  'Angry',
  'Embarrassed',
] as const;

export const QUICK_CHECK_IN_INTRO =
  'No analysis right now. Just notice how you feel. You’ll look at Keeps and Tweaks later, once the emotions settle.';
