/**
 * Commitment Challenges (PLAN.md feature H): each chapter's commitment (Ch. 4–9) as a one-week challenge
 * with a daily check-in. DRAFT FOR ALEX'S REVIEW.
 * - `commitment` is verbatim from the book (`source: 'book'`).
 * - Titles, the daily check-in question and day tips were written for the app (`source: 'new'`).
 * Each challenge unlocks after its exercise is completed.
 */
import type { ExerciseId, Text } from './exercises';

export interface Challenge {
  id: string;
  chapter: number;
  exercise: ExerciseId;
  title: string;
  durationDays: 7;
  commitment: Text;
  /** Asked once a day; answered Yes / Partly / No, with an optional note. */
  dailyCheckIn: Text;
  /** Short nudges shown on days 1–7. */
  dayTips: Text[];
}

const book = (text: string): Text => ({ text, source: 'book' });
const app = (text: string): Text => ({ text, source: 'new' });

export const CHECK_IN_ANSWERS = ['Yes', 'Partly', 'No'] as const;

export const CHALLENGES: readonly Challenge[] = [
  {
    id: 'process-week',
    chapter: 4,
    exercise: 'performance-goals',
    title: 'Process Week',
    durationDays: 7,
    commitment: book(
      'I commit to practicing these performance goals consistently in training and competition. I will focus on what I can control, trust the process, and give my best effort regardless of the outcome.',
    ),
    dailyCheckIn: app('Did you work on your performance goals today?'),
    dayTips: [
      app('Read your performance goals before you train.'),
      app('Catch one outcome thought today and swap it for a performance goal.'),
      app('Pick one goal and give it your full attention for one drill.'),
      app('Halfway. Which goal felt most natural this week?'),
      app('If you didn’t train today, picture yourself doing one goal well.'),
      app('Notice how it feels to play without chasing a result.'),
      app('Last day. Which goal do you want to keep for next week?'),
    ],
  },
  {
    id: 'refocus-week',
    chapter: 5,
    exercise: 'focus-refocus',
    title: 'Refocus Week',
    durationDays: 7,
    commitment: book('I will focus on what I can control and refocus whenever my attention drifts away from the present moment.'),
    dailyCheckIn: app('Did you use your refocusing technique when you got distracted today?'),
    dayTips: [
      app('Practice your technique once before training, so it’s ready.'),
      app('Notice one distraction today. Just noticing counts.'),
      app('Use your technique after the very next mistake.'),
      app('Halfway. Is your cue word still the right one for you?'),
      app('Try your technique in a non-sport moment, like before a test.'),
      app('Repetition builds the connection. Use it every time.'),
      app('Last day. How fast can you refocus now compared with day one?'),
    ],
  },
  {
    id: 'confidence-week',
    chapter: 6,
    exercise: 'confidence-bank',
    title: 'Confidence Week',
    durationDays: 7,
    commitment: book(
      'I will stop allowing self-doubt to define me and start using the evidence of my strengths, preparation, and past experiences to build my confidence.',
    ),
    dailyCheckIn: app('Did you read your Confidence Bank or use a confidence statement today?'),
    dayTips: [
      app('Read your Confidence Bank before training.'),
      app('Add one new deposit from today.'),
      app('When a Drainer shows up, make a withdrawal.'),
      app('Halfway. Which statement works best for you?'),
      app('Write down one piece of positive feedback you got recently.'),
      app('Notice a moment you believed in yourself today.'),
      app('Last day. Add a challenge you overcame this week.'),
    ],
  },
  {
    id: 'mindset-week',
    chapter: 7,
    exercise: 'two-mindsets',
    title: 'Two-Mindset Week',
    durationDays: 7,
    commitment: book(
      'I will embrace mistakes as opportunities to grow in practice and trust my preparation when it is time to compete. I will recognize when my mindset shifts and work to bring myself back to what the moment requires.',
    ),
    dailyCheckIn: app('Did you use the right mindset today?'),
    dayTips: [
      app('Before practice, say your Training Mindset reminder.'),
      app('In practice, treat one mistake as information, not failure.'),
      app('Before competition, say your Game-Day reminder.'),
      app('Halfway. When did you last catch yourself switching mindsets?'),
      app('Make one drill harder than it needs to be.'),
      app('In competition, let one mistake go without analyzing it.'),
      app('Last day. Which mindset was harder for you to keep?'),
    ],
  },
  {
    id: 'warmup-week',
    chapter: 8,
    exercise: 'pregame-routine',
    title: 'Mental Warm-Up Week',
    durationDays: 7,
    commitment: book(
      'I will take responsibility for preparing my mind just as I prepare my body. I will develop a consistent pre-game mental routine that helps me manage my thoughts, build confidence, and focus on performing my best.',
    ),
    dailyCheckIn: app('Did you do your mental warm-up before training or competing today?'),
    dayTips: [
      app('Run through your routine once, even with no game today.'),
      app('Notice your first thought about your next competition.'),
      app('Try your “on the way” step on your next drive or ride.'),
      app('Halfway. Which tool helps you most so far?'),
      app('Use your routine before practice, not just games.'),
      app('Adjust one step that didn’t fit your schedule.'),
      app('Last day. What will you keep in your routine?'),
    ],
  },
  {
    id: 'growth-week',
    chapter: 9,
    exercise: 'keeps-tweaks',
    title: 'Growth Week',
    durationDays: 7,
    commitment: book(
      'I will use every competition as an opportunity to learn. I will recognize what I did well, identify areas for improvement, and turn those lessons into purposeful action during practice.',
    ),
    dailyCheckIn: app('Did you work on a Tweak or reflect on your last game today?'),
    dayTips: [
      app('After your next game, wait until you’ve calmed down to reflect.'),
      app('Write one Keep from your last practice or game.'),
      app('Turn one Tweak into a performance goal.'),
      app('Halfway. Did you work on your Tweak in practice?'),
      app('Watch film or replay one moment in your head.'),
      app('Notice a Tweak that’s turning into a Keep.'),
      app('Last day. What progress did you make this week?'),
    ],
  },
];
