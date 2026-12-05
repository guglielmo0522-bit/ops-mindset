/**
 * Shared, framework-free types. No imports from React Native or Firebase SDKs,
 * so Cloud Functions can reuse this folder.
 */

/** Satisfied by Firestore Timestamps from both @react-native-firebase and firebase-admin. */
export interface TimestampLike {
  seconds: number;
  nanoseconds: number;
  toDate(): Date;
}

/** Calendar day in the athlete's local time zone, "YYYY-MM-DD". Used for streaks and daily check-ins. */
export type LocalDate = string;

/** 24-hour local time, "HH:mm". */
export type LocalTime = string;

export type WithId<T> = T & { id: string };

/** Fields every document written by the app carries. */
export interface Audited {
  createdAt: TimestampLike;
  updatedAt: TimestampLike;
}
