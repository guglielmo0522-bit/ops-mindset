import type { Audited, LocalDate, TimestampLike } from './common';

/** child = a profile in a parent's account (any age under 18); teen and adult = the athlete's own login. */
export type AthleteKind = 'child' | 'teen' | 'adult';

export type CompetitiveLevel =
  | 'recreational'
  | 'club'
  | 'high_school'
  | 'academy'
  | 'college'
  | 'professional'
  | 'other';

/** athletes/{athleteId} — one per athlete (child profile, teen or adult). */
export interface AthleteDoc extends Audited {
  kind: AthleteKind;
  /** The only account that may read and write this athlete's training data. Child: the parent. Teen/adult: themselves. */
  ownerUid: string;
  /** Child: same as ownerUid. Teen: the linked parent, who may read the progress summary only. */
  parentUid?: string;
  displayName: string; // First name or nickname
  birthDate: LocalDate; // Full date of birth, "YYYY-MM-DD"; drives the turning-13 and turning-18 prompts
  sport: string; // From the list or typed in
  position?: string;
  level?: CompetitiveLevel;
  /** Mental Game Commitment (onboarding ritual). */
  commitmentSignedAt?: TimestampLike;
  commitmentSignedName?: string;
  commitmentVersion?: string; // Which wording was signed (content/commitment.ts)
  onboardingCompletedAt?: TimestampLike;
  /** Personal reminders for each mode (Ch. 7 exercise). */
  practiceReminderText?: string;
  gameReminderText?: string;
  /** Child only: the consent record that allows this profile to exist. */
  consentId?: string;
}

/**
 * athletes/{athleteId}/summary/progress
 * The only athlete data a linked teen's parent can read (progress-only view).
 */
export interface ProgressSummary {
  /** Written with merge updates as the athlete trains, so any field may be missing until its first use. */
  streakDays?: number;
  longestStreakDays?: number;
  lastActiveDate?: LocalDate;
  activeDates?: LocalDate[]; // Every day with a completed mental-training activity (decision 7)
  sessionsCompleted?: number;
  goalsCreated?: number;
  goalsWorkedOn?: number;
  reflectionsCompleted?: number;
  tweaksTurnedIntoGoals?: number;
  mindsetChecks?: number;
  mindsetCorrect?: number; // Used for mindset accuracy = correct / checks
  challengesCompleted?: number;
  reps?: number; // Mental Reps earned (game layer); drives the level
  updatedAt: TimestampLike;
}
