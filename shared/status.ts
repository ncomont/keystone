import { type LinkedItems, projectRef, stepRef, waitsFor } from './links.ts';
import { type Link, type Plan, type Project, type Step, type StepStatus, stepsOf } from './plan.ts';

/** Where a project or a step stands. Always computed, never stored. */
export type WorkStatus = 'blocked' | 'ready' | 'in_progress' | 'done';

export function isStepDone(step: Step): boolean {
  return step.status === 'done';
}

/** A project without steps is never done: there is still work to define. */
export function isProjectDone(plan: Plan, project: Project): boolean {
  const steps = stepsOf(plan, project.id);
  return steps.length > 0 && steps.every(isStepDone);
}

export function stepStatus(plan: Plan, step: Step): WorkStatus {
  if (step.status !== 'todo') return step.status;
  return hasAny(pendingBlockers(plan, step)) ? 'blocked' : 'ready';
}

export function projectStatus(plan: Plan, project: Project): WorkStatus {
  if (isProjectDone(plan, project)) return 'done';
  if (hasAny(pendingProjectBlockers(plan, project.id))) return 'blocked';
  const steps = stepsOf(plan, project.id);
  // Every remaining step waits for another project.
  if (steps.length > 0 && availableSteps(plan, project.id).length === 0) return 'blocked';
  return isProjectStarted(plan, project) ? 'in_progress' : 'ready';
}

/**
 * Whether a step can be given a status, considering what it waits for. It may start once all of
 * that has started, as works often overlap, but it cannot be done before all of that is.
 */
export function canSetStatus(plan: Plan, step: Step, status: StepStatus): boolean {
  if (status === 'todo' || status === step.status) return true;
  const { steps, projects } = pendingBlockers(plan, step);
  if (status === 'done') return steps.length + projects.length === 0;
  return (
    steps.every((blocker) => blocker.status === 'in_progress') &&
    projects.every((blocker) => isProjectStarted(plan, blocker))
  );
}

function isProjectStarted(plan: Plan, project: Project): boolean {
  return stepsOf(plan, project.id).some((step) => step.status !== 'todo');
}

/** Steps that can be worked on now. */
export function availableSteps(plan: Plan, projectId: string): Step[] {
  return stepsOf(plan, projectId).filter((step) =>
    ['ready', 'in_progress'].includes(stepStatus(plan, step)),
  );
}

/** What must be finished before any step of the project. */
export function pendingProjectBlockers(plan: Plan, projectId: string): LinkedItems {
  return pending(plan, waitsFor(plan, projectRef(projectId)));
}

/** All that a step still waits for, whether by itself or because its whole project does. */
export function pendingBlockers(plan: Plan, step: Step): LinkedItems {
  const own = pending(plan, waitsFor(plan, stepRef(step.id)));
  const ofProject = pendingProjectBlockers(plan, step.projectId);
  // The same item may block both the step and its project.
  return {
    projects: [...new Set([...own.projects, ...ofProject.projects])],
    steps: [...new Set([...own.steps, ...ofProject.steps])],
  };
}

function pending(plan: Plan, { projects, steps }: LinkedItems): LinkedItems {
  return {
    projects: projects.filter((project) => !isProjectDone(plan, project)),
    steps: steps.filter((step) => !isStepDone(step)),
  };
}

function hasAny({ projects, steps }: LinkedItems): boolean {
  return projects.length + steps.length > 0;
}

/** Pairs of projects linked only through some of the steps of at least one of them. */
export function partialLinks(plan: Plan): Link[] {
  const projectIds = new Map(plan.steps.map(({ id, projectId }) => [id, projectId]));
  const links = new Map<string, Link>();
  const candidates = [
    ...plan.stepLinks.map((l) => [projectIds.get(l.blockerId), projectIds.get(l.blockedId)]),
    ...plan.projectToStepLinks.map((l) => [l.blockerId, projectIds.get(l.blockedId)]),
    ...plan.stepToProjectLinks.map((l) => [projectIds.get(l.blockerId), l.blockedId]),
  ];
  for (const [blockerId, blockedId] of candidates) {
    if (!blockerId || !blockedId || blockerId === blockedId) continue;
    links.set(`${blockerId}>${blockedId}`, { blockerId, blockedId });
  }
  for (const link of plan.projectLinks) links.delete(`${link.blockerId}>${link.blockedId}`);
  return [...links.values()];
}
