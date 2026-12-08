/**
 * Onboarding introduction: the three pillars and AAR, adapted from Chapter 3 ("What Is Mental Training?").
 * DRAFT for Alex's review: shortened for phone screens, ideas and wording kept close to the book.
 */
export const PILLARS = [
  {
    key: 'technical',
    title: 'Technical / Tactical',
    body: 'Your skills and game sense. Like a basketball player working on their shooting form.',
  },
  {
    key: 'physical',
    title: 'Physical',
    body: 'Your fitness, speed and strength. Like that same player running sprints after practice.',
  },
  {
    key: 'mental',
    title: 'Mental',
    body: 'The pillar most athletes forget to train. Without it, no one gets to see what you can really do.',
  },
] as const;

export const PILLARS_INTRO =
  'Every sport has three pillars. Most athletes train the first two. OPS Mindset trains the third, and it matters more the higher you go.';

export const AAR = [
  { key: 'awareness', title: 'Awareness', body: 'Notice your thoughts and the emotions that follow.' },
  { key: 'action', title: 'Action', body: 'Use a tool to manage those thoughts.' },
  { key: 'reaction', title: 'Reaction', body: 'Taking action leads to a positive reaction, and you stay mentally sharp.' },
] as const;

export const AAR_INTRO = 'Every exercise in the app follows the same formula: Awareness, Action and Reaction.';

export const CONSISTENCY_NOTE =
  'Like your technical and physical skills, your mental game takes time. The more consistently you train it, the sooner you’ll see the difference.';
