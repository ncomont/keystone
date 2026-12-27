import { nextColor } from './create.ts';
import { blockedBy, blockersOf, projectRef, unlocks, waitsFor, withoutLinksOf } from './links.ts';
import { type Link, type Plan, type Project, type Step, stepsOf } from './plan.ts';
import { offsetBelow } from './positions.ts';

/**
 * Turns a project that has grown too big into a place. Each step becomes a project of that
 * place and keeps its progress, costs, dates and links. What had to be finished before the
 * project now comes before its first steps, and what waited for the project now waits for its
 * last ones.
 *
 * A project without steps has nothing to carry its links, so they are removed.
 */
export function convertToPlace(plan: Plan, projectId: string): Plan {
  const project = plan.projects.find(({ id }) => id === projectId);
  if (!project) return plan;

  const others = plan.projects.filter(({ id }) => id !== projectId);
  const steps = stepsOf(plan, projectId);
  const stepIds = new Set(steps.map(({ id }) => id));
  const isInside = (link: Link) => stepIds.has(link.blockerId) && stepIds.has(link.blockedId);
  const innerLinks = plan.stepLinks.filter(isInside);
  const firstSteps = steps.filter(({ id }) => blockersOf(steps, innerLinks, id).length === 0);
  const lastSteps = steps.filter(({ id }) => blockedBy(steps, innerLinks, id).length === 0);
  const before = waitsFor(plan, projectRef(projectId));
  const after = unlocks(plan, projectRef(projectId));
  const links = withoutLinksOf(plan, [projectRef(projectId)]);
  const offset = offsetBelow(others, steps);

  return {
    places: [
      ...plan.places,
      { id: project.id, name: project.name, notes: project.notes, color: nextColor(plan) },
    ],
    projects: [...others, ...steps.map((step) => toProject(step, project.id, offset))],
    steps: plan.steps.map((step) => (stepIds.has(step.id) ? toOnlyStep(step) : step)),
    projectLinks: [
      ...links.projectLinks,
      ...innerLinks,
      ...linkAll(before.projects, firstSteps),
      ...linkAll(lastSteps, after.projects),
    ],
    stepLinks: links.stepLinks.filter((link) => !isInside(link)),
    projectToStepLinks: [...links.projectToStepLinks, ...linkAll(lastSteps, after.steps)],
    stepToProjectLinks: [...links.stepToProjectLinks, ...linkAll(before.steps, firstSteps)],
  };
}

/** The new project takes the id of its step: they are stored apart, so they cannot clash. */
function toProject(step: Step, placeId: string, offset: number): Project {
  return {
    id: step.id,
    placeId,
    name: step.name,
    notes: step.notes,
    dueDate: step.dueDate,
    position: { x: step.position.x, y: step.position.y + offset },
  };
}

/** The step stays inside the project it became, so that no progress or cost is lost. */
function toOnlyStep(step: Step): Step {
  return { ...step, projectId: step.id, notes: '', position: { x: 0, y: 0 } };
}

function linkAll(blockers: { id: string }[], blocked: { id: string }[]): Link[] {
  return blockers.flatMap((a) => blocked.map((b) => ({ blockerId: a.id, blockedId: b.id })));
}
