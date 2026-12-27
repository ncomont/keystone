import { type Day, fromDay, toDay } from '../../shared/dates.ts';
import type { Forecast } from '../../shared/forecast.ts';
import type { StepStatus } from '../../shared/plan.ts';
import type { WorkStatus } from '../../shared/status.ts';

/** Wording shared by several parts of the interface. */

export const WORK_STATUS_LABELS: Record<WorkStatus, string> = {
  blocked: 'Blocked',
  ready: 'Ready',
  in_progress: 'In progress',
  done: 'Done',
};

export const STEP_STATUS_LABELS: Record<StepStatus, string> = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
};

/** Among the steps of a project, to pick all of them at once. */
export const WHOLE_PROJECT = 'The whole project';

export function displayName(item: { name: string }): string {
  return item.name.trim() || 'Untitled';
}

export function countOf(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

export function formatDay(day: Day): string {
  const isThisYear = fromDay(day).startsWith(String(new Date().getFullYear()));
  return formatWith(day, {
    day: 'numeric',
    month: 'short',
    year: isThisYear ? undefined : 'numeric',
  });
}

/** Without the year, where it is obvious. */
export function formatShortDay(day: Day): string {
  return formatWith(day, { day: 'numeric', month: 'short' });
}

export function formatDate(date: string): string {
  return formatDay(toDay(date));
}

export function formatMonth(day: Day): string {
  return formatWith(day, { month: 'long', year: 'numeric' });
}

/** `null` when on time. */
export function describeDelay({ lateDays, isOverdue, cause }: Forecast): string | null {
  if (lateDays === 0) return null;
  const days = countOf(lateDays, 'day');
  if (cause) return `${days} late because of ${displayName(cause)}`;
  return isOverdue ? `${days} overdue` : `Needs ${days} more than planned`;
}

function formatWith(day: Day, options: Intl.DateTimeFormatOptions): string {
  return new Date(fromDay(day)).toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' });
}
