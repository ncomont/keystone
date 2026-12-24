import { type Day, firstOfMonth, weekday } from '../../../shared/dates.ts';
import type { Forecast } from '../../../shared/forecast.ts';

const DAYS_BEFORE = 7;
const DAYS_AFTER = 28;

export interface Range {
  start: Day;
  /** Not included. */
  end: Day;
}

/** Everything to show, always around today, on whole weeks. */
export function rangeOf(forecasts: Forecast[], today: Day): Range {
  const starts = forecasts.flatMap(({ bar }) => (bar ? [bar.start] : []));
  const ends = forecasts.flatMap(({ bar, expectedEnd }) =>
    bar ? [Math.max(bar.end, expectedEnd ?? bar.end)] : [],
  );
  const start = Math.min(today, ...starts) - DAYS_BEFORE;
  const end = Math.max(today, ...ends) + DAYS_AFTER;
  return { start: start - weekday(start), end: end + 7 - weekday(end) };
}

export function mondaysIn({ start, end }: Range): Day[] {
  const first = start + ((7 - weekday(start)) % 7);
  return Array.from({ length: Math.ceil((end - first) / 7) }, (_, week) => first + week * 7);
}

/** The visible part of each month. */
export function monthsIn({ start, end }: Range): Range[] {
  const months: Range[] = [];
  for (let day = start; day < end; day = firstOfMonth(day, 1)) {
    months.push({ start: day, end: Math.min(firstOfMonth(day, 1), end) });
  }
  return months;
}

/** Earliest first; what has no date comes last. */
export function sortByStart<T extends { id: string }>(
  items: T[],
  forecasts: Map<string, Forecast>,
): T[] {
  const startOf = ({ id }: T) => forecasts.get(id)?.bar?.start ?? Number.MAX_SAFE_INTEGER;
  return [...items].sort((a, b) => startOf(a) - startOf(b));
}
