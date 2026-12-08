/**
 * Mindset cues: short phrases for the Game-Day and Training screens, refocusing and confidence.
 * DRAFT FOR ALEX'S REVIEW. All cues below are from the book (`source: 'book'`) unless marked 'new'.
 */
import type { Text } from './exercises';

const book = (text: string): Text => ({ text, source: 'book' });
const app = (text: string): Text => ({ text, source: 'new' });

export const CUES = {
  /** Game-Day Mindset screen (navy and orange); also for switching back when over-thinking in competition. */
  gameDay: [
    book('Less thinking, more doing.'),
    book('You’ve put in the work. Now go play.'),
    app('Trust your training.'),
    book('Play your game.'),
    app('This play is the most important one. Then the next.'),
  ],
  /** Training Mindset screen (blue); also for switching back when practice feels like a game. */
  training: [
    book('Focus on improvement.'),
    book('Be willing to learn.'),
    app('Make practice uncomfortable so games become comfortable.'),
    app('Mistakes here are information.'),
  ],
  /** Refocusing cue words (Chapter 5). Athletes can also write their own. */
  refocus: [book('Next play.'), book('Let it go.'), book('Trust.'), book('Compete.'), book('Goldfish mentality.')],
  /** Confidence statements (Chapters 6 and 8). */
  confidence: [
    book('You belong here.'),
    book('I trained all season for this; I’m ready to dominate.'),
    book('I’ve handled pressure before, and one mistake does not define my ability.'),
    book('I deserve to be in this match because I worked hard and qualified for this tournament.'),
  ],
} as const;

export type CueGroup = keyof typeof CUES;
