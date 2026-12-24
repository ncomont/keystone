import { blockedBy, blockersOf } from './links.ts';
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
  const isBlocked =
    pendingStepBlockers(plan, step.id).length > 0 ||
    pendingProjectBlockers(plan, step.projectId).length > 0;
  return isBlocked ? 'blocked' : 'ready';
}

export function projectStatus(plan: Plan, project: Project): WorkStatus {
  if (isProjectDone(plan, project)) return 'done';
  if (pendingProjectBlockers(plan, project.id).length > 0) return 'blocked';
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
  const steps = pendingStepBlockers(plan, step.id);
  const projects = pendingProjectBlockers(plan, step.projectId);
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

export function pendingProjectBlockers(plan: Plan, projectId: string): Project[] {
  return blockersOf(plan.projects, plan.projectLinks, projectId).filter(
    (project) => !isProjectDone(plan, project),
  );
}

export function pendingStepBlockers(plan: Plan, stepId: string): Step[] {
  return blockersOf(plan.steps, plan.stepLinks, stepId).filter((step) => !isStepDone(step));
}

/** Steps of other projects that must be finished before this one. */
export function outsideBlockers(plan: Plan, step: Step): Step[] {
  return blockersOf(plan.steps, plan.stepLinks, step.id).filter(
    ({ projectId }) => projectId !== step.projectId,
  );
}

/** Steps of other projects that wait for this one. */
export function outsideBlocked(plan: Plan, step: Step): Step[] {
  return blockedBy(plan.steps, plan.stepLinks, step.id).filter(
    ({ projectId }) => projectId !== step.projectId,
  );
}

/** Pairs of projects linked only through some of their steps. */
export function partialLinks(plan: Plan): Link[] {
  const projectIds = new Map(plan.steps.map(({ id, projectId }) => [id, projectId]));
  const links = new Map<string, Link>();
  for (const stepLink of plan.stepLinks) {
    const blockerId = projectIds.get(stepLink.blockerId);
    const blockedId = projectIds.get(stepLink.blockedId);
    if (!blockerId || !blockedId || blockerId === blockedId) continue;
    links.set(`${blockerId}>${blockedId}`, { blockerId, blockedId });
  }
  for (const link of plan.projectLinks) links.delete(`${link.blockerId}>${link.blockedId}`);
  return [...links.values()];
}
