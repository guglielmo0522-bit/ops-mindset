import type { Audited, LocalDate, LocalTime, TimestampLike } from './common';
import type { SessionModeKey } from './modes';

// ---------- B. Practice vs. Game mode (Ch. 7) ----------

/** athletes/{id}/sessions/{sessionId} */
export interface SessionDoc extends Audited {
  mode: SessionModeKey;
  date: LocalDate;
  goalIds: string[]; // Goals shown in Training Mindset
  mindsetCheck?: MindsetCheck; // Practice: straight after. Game: in the next-day reflection instead.
  refocus?: { used: boolean; worked?: boolean }; // E. usage log
}

export interface MindsetCheck {
  usedRightMindset: 'yes' | 'partly' | 'no';
  switched: boolean;
  trigger?: string;
  nextTime?: string;
}

// ---------- C. Performance goals (Ch. 4) ----------

export type GoalStatus = 'active' | 'achieved' | 'archived';

/** athletes/{id}/goals/{goalId} */
export interface GoalDoc extends Audited {
  outcomeExpectation?: string; // "I want to score"
  goalText: string; // "Create space, make effective runs, hit my target"
  actions: string[]; // "To work toward my outcome, I will…"
  fromReflectionId?: string; // Tweak → Goal
  fromTweakIndex?: number;
  status: GoalStatus;
  workedOnDates: LocalDate[];
}

// ---------- D. Confidence Bank and Drainers (Ch. 6) ----------

export type BankCategory = 'strength' | 'accomplishment' | 'feedback' | 'challenge_overcome' | 'statement';

/** athletes/{id}/bank/{entryId} */
export interface BankEntryDoc extends Audited {
  category: BankCategory;
  text: string;
}

/** athletes/{id}/drainers/{drainerId} */
export interface DrainerDoc extends Audited {
  text: string; // "Comparing myself to other players"
  pairedBankIds: string[]; // Evidence shown by "Make a Withdrawal"
}

// ---------- E. Focus and Refocus Builder (Ch. 5) ----------

/** athletes/{id}/focus/plan (single document) */
export interface FocusPlanDoc extends Audited {
  controllables: string[];
  uncontrollables: string[];
  distractions: string[];
  cueWord?: string; // "Goldfish mentality", "Next play"
  physicalReset?: string; // Brush off shoulder, fix a sock
  resetBreath: boolean;
}

/** athletes/{id}/refocusLogs/{logId}: "Did I use it? Did it work?" after a session or a reset. */
export interface RefocusLogDoc extends Audited {
  date: LocalDate;
  used: boolean;
  worked?: boolean;
  mode?: SessionModeKey;
}

// ---------- F. Pre-Game Mental Warm-Up (Ch. 8) ----------

export type WarmupTool =
  | 'confidence_statements'
  | 'bank_review'
  | 'breathing'
  | 'music'
  | 'process_goals'
  | 'visualization'; // Pro (v1.1)

export type RoutinePhaseKey = 'day_before' | 'on_the_way' | 'thirty_min' | 'immediately';

export interface RoutineStep {
  tool: WarmupTool;
  note?: string;
}

/** athletes/{id}/routines/{routineId} */
export interface RoutineDoc extends Audited {
  name: string;
  phases: Record<RoutinePhaseKey, RoutineStep[]>;
  thoughts: { text: string; helpful: boolean }[]; // Pre-game thoughts check
  phaseNotes?: Partial<Record<RoutinePhaseKey, string>>; // "Playlist in the car", "Three breaths at the line"
  lastRunAt?: TimestampLike;
}

// ---------- G. Keeps & Tweaks (Ch. 9) ----------

export type ReflectionArea = 'effort' | 'decisions' | 'execution' | 'mindset' | 'response_to_challenges';

export interface ReflectionItem {
  text: string;
  area?: ReflectionArea;
}

/** athletes/{id}/reflections/{reflectionId} */
export interface ReflectionDoc extends Audited {
  gameDate: LocalDate;
  quickCheckIn?: { emotions: string[]; note?: string; at: TimestampLike }; // Emotions only, no analysis
  keeps: ReflectionItem[];
  tweaks: ReflectionItem[];
  completedAt?: TimestampLike; // Full reflection done
  /** After a game the mindset check happens here, the next day, not straight after the game (Ch. 7 and 9). */
  mindsetCheck?: MindsetCheck;
  refocus?: { used: boolean; worked?: boolean };
  followUp?: { workedOnGoals: boolean; progress?: string; stillToImprove?: string; at: TimestampLike };
}

// ---------- H. Commitment challenges ----------

/** Chapters whose "Put It Into Practice" commitment becomes a one-week challenge. */
export type ChallengeChapter = 4 | 5 | 6 | 7 | 8 | 9;

/** athletes/{id}/challenges/{challengeId} */
export interface ChallengeDoc extends Audited {
  chapter: ChallengeChapter;
  startedOn: LocalDate;
  /** One per day at most. Every answer counts as showing up, "no" included: honesty is the effort. */
  checkIns: ChallengeCheckIn[];
  completedAt?: TimestampLike;
  /** Earned with enough check-ins (CHALLENGE_RULES.badgeCheckIns). */
  badge?: boolean;
}

export interface ChallengeCheckIn {
  date: LocalDate;
  answer: 'yes' | 'partly' | 'no';
  note?: string;
}

// ---------- L. Confidence and focus check-ins ----------

/** athletes/{id}/checkins/{checkinId} */
export interface CheckinDoc extends Audited {
  date: LocalDate;
  confidence: 1 | 2 | 3 | 4 | 5;
  focus: 1 | 2 | 3 | 4 | 5;
}

// ---------- K. Reminders ----------

export type ReminderType =
  | 'bank_review'
  | 'refocus_practice'
  | 'pregame_warmup'
  | 'reflection'
  | 'challenge_checkin'
  | 'daily_tip'; // Pro (v1.1)

/** Days of week, 1 = Monday … 7 = Sunday (ISO). */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type ReminderSchedule =
  | { kind: 'daily'; time: LocalTime }
  | { kind: 'weekly'; weekday: Weekday; time: LocalTime }
  | { kind: 'days'; weekdays: Weekday[]; time: LocalTime };

/** athletes/{id}/reminders/{reminderId} — synced; each device schedules local notifications from these. */
export interface ReminderDoc extends Audited {
  type: ReminderType;
  schedule: ReminderSchedule;
  enabled: boolean;
}
