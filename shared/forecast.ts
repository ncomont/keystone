import { type Day, toDay } from './dates.ts';
import type { LinkedItems } from './links.ts';
import { type Plan, type Project, type Step, stepsOf } from './plan.ts';
import { isProjectDone, isStepDone, pendingBlockers, pendingProjectBlockers } from './status.ts';

/**
 * When things should happen, and how lateness spreads.
 *
 * Work is expected to end on its due date, but not before today, nor before what blocks it.
 * Comparing that expected end with the due date tells how late an item will be, and which other
 * item is the cause.
 */

export interface Forecast {
  /** Days to show on the timeline; `null` when nothing says when it happens. */
  bar: { start: Day; end: Day } | null;
  /** Whether a due date was set, rather than deduced from what comes before. */
  hasDueDate: boolean;
  /** `null` once done. */
  expectedEnd: Day | null;
  /** 0 when on time. */
  lateDays: number;
  isOverdue: boolean;
  /** What makes it late; `null` when it is only late by itself. */
  cause: Step | Project | null;
}

export interface PlanForecast {
  projects: Map<string, Forecast>;
  steps: Map<string, Forecast>;
}

interface Constraint {
  end: Day;
  source: Step | Project;
}

export function forecastPlan(plan: Plan, today: Day): PlanForecast {
  const projects = new Map<string, Forecast>();
  const steps = new Map<string, Forecast>();

  /** When the last of the blockers is expected to end. */
  function latestBlocker({ projects, steps }: LinkedItems): Constraint | null {
    return latest([
      ...projects.map((p) => constraint(p, forProject(p))),
      ...steps.map((s) => constraint(s, forStep(s))),
    ]);
  }

  function forStep(step: Step): Forecast {
    const known = steps.get(step.id);
    if (known) return known;
    // Protects against an endless loop, should the file contain a cycle.
    steps.set(step.id, UNKNOWN);
    const blocker = isStepDone(step) ? null : latestBlocker(pendingBlockers(plan, step));
    const forecast = forecastStep(step, blocker, today);
    steps.set(step.id, forecast);
    return forecast;
  }

  function forProject(project: Project): Forecast {
    const known = projects.get(project.id);
    if (known) return known;
    projects.set(project.id, UNKNOWN);
    const own = stepsOf(plan, project.id).map((step) => ({ step, forecast: forStep(step) }));
    const forecast = isProjectDone(plan, project)
      ? {
          ...UNKNOWN,
          bar: spanOf(
            own.map(({ forecast }) => forecast.bar),
            project.dueDate,
          ),
        }
      : forecastProject(
          project,
          own,
          latestBlocker(pendingProjectBlockers(plan, project.id)),
          today,
        );
    projects.set(project.id, forecast);
    return forecast;
  }

  plan.projects.forEach(forProject);
  return { projects, steps };
}

const UNKNOWN: Forecast = {
  bar: null,
  hasDueDate: false,
  expectedEnd: null,
  lateDays: 0,
  isOverdue: false,
  cause: null,
};

function forecastStep(step: Step, blocker: Constraint | null, today: Day): Forecast {
  const due = step.dueDate === null ? null : toDay(step.dueDate);
  const length = step.durationDays ?? 1;
  const hasDueDate = due !== null;
  const plannedBar = due === null ? null : { start: due - length + 1, end: due };
  if (isStepDone(step)) return { ...UNKNOWN, bar: plannedBar, hasDueDate };

  const remainingDays = step.status === 'in_progress' ? 1 : length;
  const ownEnd = Math.max(due ?? today, today + remainingDays - 1);
  // Without a known duration, it may end the same day as what it waits for.
  const blockedEnd = blocker ? blocker.end + (step.durationDays ?? 0) : Number.NEGATIVE_INFINITY;
  const expectedEnd = Math.max(ownEnd, blockedEnd);

  const estimatedBar =
    blocker || step.durationDays ? { start: expectedEnd - length + 1, end: expectedEnd } : null;
  return {
    bar: plannedBar ?? estimatedBar,
    hasDueDate,
    expectedEnd,
    lateDays: due === null ? 0 : expectedEnd - due,
    isOverdue: due !== null && due < today,
    cause: due !== null && blockedEnd > ownEnd ? (blocker?.source ?? null) : null,
  };
}

function forecastProject(
  project: Project,
  steps: { step: Step; forecast: Forecast }[],
  blocker: Constraint | null,
  today: Day,
): Forecast {
  const due = project.dueDate === null ? null : toDay(project.dueDate);
  const lastStep = latest(steps.map(({ step, forecast }) => constraint(step, forecast)));
  const last = lastStep ?? blocker;
  const expectedEnd = Math.max(today, due ?? today, last?.end ?? today);
  const ownLateDays = due === null ? 0 : Math.max(0, expectedEnd - due);

  // A project is also late when one of its steps is, even if it has no due date itself.
  const latestStep = steps.reduce<{ step: Step; forecast: Forecast } | null>(
    (worst, s) => (s.forecast.lateDays > (worst?.forecast.lateDays ?? 0) ? s : worst),
    null,
  );
  const stepLateDays = latestStep?.forecast.lateDays ?? 0;
  const isLateBySteps = stepLateDays > ownLateDays;

  return {
    bar: spanOf(
      steps.map(({ forecast }) => forecast.bar),
      project.dueDate,
    ),
    hasDueDate: due !== null || steps.some(({ forecast }) => forecast.hasDueDate),
    expectedEnd,
    lateDays: Math.max(ownLateDays, stepLateDays),
    isOverdue: (due !== null && due < today) || steps.some(({ forecast }) => forecast.isOverdue),
    cause: isLateBySteps
      ? (latestStep?.step ?? null)
      : ownLateDays > 0
        ? (last?.source ?? null)
        : null,
  };
}

/** From the first to the last day of all bars, up to the due date if there is one. */
function spanOf(bars: Forecast['bar'][], dueDate: string | null): Forecast['bar'] {
  const known = bars.filter((bar) => bar !== null);
  const due = dueDate === null ? [] : [toDay(dueDate)];
  const starts = [...known.map(({ start }) => start), ...due];
  if (starts.length === 0) return null;
  return {
    start: Math.min(...starts),
    end: Math.max(...known.map(({ end }) => end), ...due),
  };
}

function constraint(source: Step | Project, { expectedEnd }: Forecast): Constraint | null {
  return expectedEnd === null ? null : { end: expectedEnd, source };
}

function latest(constraints: (Constraint | null)[]): Constraint | null {
  return constraints.reduce((a, b) => (b && (!a || b.end > a.end) ? b : a), null);
}
