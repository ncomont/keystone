import { removeProject, removeStep } from './operations.ts';
import { type Plan, stepsOf } from './plan.ts';

/**
 * Projects and steps just created. They are on screen at once, but only become part of the plan to
 * save when something is filled in.
 */

export interface Draft {
  id: string;
  /** Links it was created with. Any other was drawn on purpose. */
  linkCount: number;
}

/** What a change has just created empty. */
export function draftsCreated(before: Plan, after: Plan): Draft[] {
  const knownIds = new Set([...before.projects, ...before.steps].map(({ id }) => id));
  return [...after.projects, ...after.steps]
    .filter(({ id }) => !knownIds.has(id))
    .map(({ id }) => ({ id, linkCount: linkCountOf(after, id) }))
    .filter((draft) => isEmpty(after, draft));
}

/** The plan to save: without the drafts that are still empty. */
export function withoutEmptyDrafts(plan: Plan, drafts: Draft[]): Plan {
  // The latest first: a project may only be empty once its own empty steps are gone.
  return drafts.reduceRight(
    (rest, draft) => (isEmpty(rest, draft) ? withoutItem(rest, draft.id) : rest),
    plan,
  );
}

/**
 * Once drafts are left, those still empty disappear and the others are drafts no more. One that
 * something else depends on, such as the next card, waits for it.
 */
export function leaveDrafts(
  plan: Plan,
  drafts: Draft[],
  leftIds: string[],
): { plan: Plan; drafts: Draft[] } {
  const isLeft = ({ id }: Draft) => leftIds.includes(id);
  const remaining = withoutEmptyDrafts(plan, drafts.filter(isLeft));
  const toSave = withoutEmptyDrafts(remaining, drafts);
  return {
    plan: remaining,
    drafts: drafts.filter(
      (draft) => exists(remaining, draft.id) && !(isLeft(draft) && exists(toSave, draft.id)),
    ),
  };
}

function isEmpty(plan: Plan, { id, linkCount }: Draft): boolean {
  return exists(plan, id) && !isFilledIn(plan, id) && linkCountOf(plan, id) <= linkCount;
}

/** Whether anything was entered, links aside. Where the card is on the map does not count. */
function isFilledIn(plan: Plan, id: string): boolean {
  const project = plan.projects.find((project) => project.id === id);
  if (project) {
    const { name, notes, dueDate } = project;
    return hasText(name, notes) || dueDate !== null || stepsOf(plan, id).length > 0;
  }
  const step = plan.steps.find((step) => step.id === id);
  if (!step) return false;
  const { name, notes, status, estimateCents, paidCents, dueDate, durationDays } = step;
  return (
    hasText(name, notes) ||
    status !== 'todo' ||
    [estimateCents, paidCents, dueDate, durationDays].some((value) => value !== null)
  );
}

function withoutItem(plan: Plan, id: string): Plan {
  return removeStep(removeProject(plan, id), id);
}

function exists(plan: Plan, id: string): boolean {
  return [...plan.projects, ...plan.steps].some((item) => item.id === id);
}

function linkCountOf(plan: Plan, id: string): number {
  const links = [
    ...plan.projectLinks,
    ...plan.stepLinks,
    ...plan.projectToStepLinks,
    ...plan.stepToProjectLinks,
  ];
  return links.filter(({ blockerId, blockedId }) => blockerId === id || blockedId === id).length;
}

function hasText(...texts: string[]): boolean {
  return texts.some((text) => text.trim() !== '');
}
