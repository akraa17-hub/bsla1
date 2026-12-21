/**
 * Canonical Date/Time Policy for BOUSALAH 2.0.
 *
 * Strictly separates:
 * - IsoTimestamp: exact UTC moment (e.g. "2026-12-21T09:50:12.000Z")
 * - CalendarDate: calendar day in YYYY-MM-DD (UTC by default unless an explicit timeZone is passed)
 * - DurationMs / DurationSeconds / DurationMinutes / ReactionTimeMs: explicit numeric units
 */

export type IsoTimestamp = string;
export type CalendarDate = string;
export type DurationMs = number;
export type DurationSeconds = number;
export type DurationMinutes = number;
export type ReactionTimeMs = number;

export const DEFAULT_TRAINING_TIMEZONE = 'UTC';

const CALENDAR_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidCalendarDate(value: unknown): value is CalendarDate {
  if (typeof value !== 'string' || !CALENDAR_DATE_REGEX.test(value)) {
    return false;
  }
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function isValidIsoTimestamp(value: unknown): value is IsoTimestamp {
  if (typeof value !== 'string' || value.length < 10) {
    return false;
  }
  const parsed = Date.parse(value);
  return Number.isFinite(parsed);
}

/**
 * Formats a Date (or timestamp) as YYYY-MM-DD using an explicit IANA timezone (default UTC).
 */
export function getCalendarDateString(
  date: Date = new Date(),
  timeZone: string = DEFAULT_TRAINING_TIMEZONE
): CalendarDate {
  if (timeZone === 'UTC') {
    return date.toISOString().split('T')[0];
  }
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const parts = formatter.formatToParts(date);
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) {
      return `${y}-${m}-${d}`;
    }
  } catch {
    // Fall back safely to UTC when environment lacks requested timezone
  }
  return date.toISOString().split('T')[0];
}

/**
 * Returns the whole-day difference (later - earlier) between two CalendarDate values.
 * Returns null if either date is invalid.
 */
export function diffCalendarDays(
  earlier: CalendarDate,
  later: CalendarDate
): number | null {
  if (!isValidCalendarDate(earlier) || !isValidCalendarDate(later)) {
    return null;
  }
  const [y1, m1, d1] = earlier.split('-').map(Number);
  const [y2, m2, d2] = later.split('-').map(Number);
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utc2 - utc1) / 86_400_000);
}

/**
 * Pure qualifying-activity streak calculation.
 *
 * Rules:
 * - Only called when `markActivity === true` (opening the app never calls this).
 * - First qualifying activity (no previous date or invalid date) -> streak = 1.
 * - Multiple qualifying activities on the same calendar date -> preserve streak (at least 1).
 * - Activity on the immediate next calendar day -> streak + 1.
 * - Gap of 2+ days -> reset streak to 1.
 * - Clock moved backward (negative day diff, e.g. timezone shift) -> preserve current streak (min 1) without decrementing.
 */
export function computeNextStreakDays(
  prevLastActiveDate: CalendarDate | null | undefined,
  prevStreakDays: number,
  activityDate: CalendarDate
): number {
  const safePrev =
    typeof prevStreakDays === 'number' && Number.isFinite(prevStreakDays) && prevStreakDays >= 0
      ? Math.floor(prevStreakDays)
      : 0;

  if (!isValidCalendarDate(activityDate)) {
    return safePrev;
  }

  if (!prevLastActiveDate || !isValidCalendarDate(prevLastActiveDate)) {
    return 1;
  }

  const diff = diffCalendarDays(prevLastActiveDate, activityDate);
  if (diff === null) {
    return 1;
  }
  if (diff === 0) {
    return Math.max(1, safePrev);
  }
  if (diff === 1) {
    return Math.max(1, safePrev) + 1;
  }
  if (diff > 1) {
    return 1;
  }
  // diff < 0 (e.g. timezone shift backward): do not penalize or double-increment
  return Math.max(1, safePrev);
}
