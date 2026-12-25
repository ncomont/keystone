import type { Plan } from '../../shared/plan.ts';

/** Changes closer than this, such as letters being typed, are undone together. */
const SAME_CHANGE_MS = 1000;
const MAX_ENTRIES = 100;

/** The plan before a change. Kept in memory only, so reloading the page forgets it. */
export interface HistoryEntry {
  previousPlan: Plan;
  /** What was done, e.g. `Deleted “Tiling”`, when it is worth telling. */
  label: string | undefined;
  changedAt: number;
}

/** A change that was undone, with the plan it had led to. */
export interface UndoneEntry extends HistoryEntry {
  nextPlan: Plan;
}

interface Timeline {
  plan: Plan;
  history: HistoryEntry[];
  undone: UndoneEntry[];
}

export function recordChange(
  history: HistoryEntry[],
  previousPlan: Plan,
  label: string | undefined,
  now: number,
): HistoryEntry[] {
  const last = history.at(-1);
  if (last && !label && !last.label && now - last.changedAt < SAME_CHANGE_MS) {
    return [...history.slice(0, -1), { ...last, changedAt: now }];
  }
  return [...history, { previousPlan, label, changedAt: now }].slice(-MAX_ENTRIES);
}

/** `null` when there is nothing to undo. */
export function undo({ plan, history, undone }: Timeline): Timeline | null {
  const last = history.at(-1);
  if (!last) return null;
  return {
    plan: last.previousPlan,
    history: history.slice(0, -1),
    undone: [...undone, { ...last, nextPlan: plan }],
  };
}

/** `null` when there is nothing to do again. */
export function redo({ history, undone }: Timeline): Timeline | null {
  const last = undone.at(-1);
  if (!last) return null;
  const { nextPlan, ...entry } = last;
  return { plan: nextPlan, history: [...history, entry], undone: undone.slice(0, -1) };
}
