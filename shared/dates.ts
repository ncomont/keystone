/**
 * Calendar days. Stored as text (`2027-01-31`), and handled as a number of days since 1970 so
 * that adding and comparing them is plain arithmetic, free of hours and time zones.
 */

export type Day = number;

const MS_PER_DAY = 86_400_000;

export function toDay(date: string): Day {
  return Date.parse(date) / MS_PER_DAY;
}

export function fromDay(day: Day): string {
  return new Date(day * MS_PER_DAY).toISOString().slice(0, 10);
}

/** The current day where the user is. */
export function currentDay(now = new Date()): Day {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / MS_PER_DAY;
}

/** 0 for Monday to 6 for Sunday. */
export function weekday(day: Day): number {
  // 1 January 1970 was a Thursday.
  return (((day + 3) % 7) + 7) % 7;
}

export function firstOfMonth(day: Day, monthsLater = 0): Day {
  const date = new Date(day * MS_PER_DAY);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + monthsLater, 1) / MS_PER_DAY;
}
