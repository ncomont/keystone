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
