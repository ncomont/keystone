import {
  type ItemRef,
  LINK_LISTS,
  projectRef,
  stepRef,
  withoutLink,
  withoutLinksOf,
} from './links.ts';
import {
  type Place,
  type Plan,
  type Position,
  type Project,
  type Step,
  type StepStatus,
  stepsOf,
} from './plan.ts';
import { canLinkItems } from './precedence.ts';
import { canSetStatus } from './status.ts';

/**
 * Every change to a plan, except turning a project into a place (`convertToPlace.ts`).
 * Pure functions: each returns a new plan, or the same one when the change is not allowed.
 */

export type PlaceChanges = Partial<Omit<Place, 'id'>>;
export type ProjectChanges = Partial<Omit<Project, 'id' | 'placeId'>>;
export type StepChanges = Partial<Omit<Step, 'id' | 'projectId' | 'status'>>;

// ----- Places -----

export function addPlace(plan: Plan, place: Place): Plan {
  return { ...plan, places: [...plan.places, place] };
}

export function updatePlace(plan: Plan, placeId: string, changes: PlaceChanges): Plan {
  return { ...plan, places: updateItem(plan.places, placeId, changes) };
}

/** Projects always need a place: only an empty one can go, and never the last. */
export function canRemovePlace(plan: Plan, placeId: string): boolean {
  return plan.places.length > 1 && !plan.projects.some((project) => project.placeId === placeId);
}

export function removePlace(plan: Plan, placeId: string): Plan {
  if (!canRemovePlace(plan, placeId)) return plan;
  return { ...plan, places: plan.places.filter(({ id }) => id !== placeId) };
}

// ----- Projects -----

export function addProject(plan: Plan, project: Project): Plan {
  return { ...plan, projects: [...plan.projects, project] };
}

export function updateProject(plan: Plan, projectId: string, changes: ProjectChanges): Plan {
  return { ...plan, projects: updateItem(plan.projects, projectId, changes) };
}

export function moveProjects(plan: Plan, positions: Map<string, Position>): Plan {
  return { ...plan, projects: moveItems(plan.projects, positions) };
}

/** Also removes its steps, and every link with them. */
export function removeProject(plan: Plan, projectId: string): Plan {
  const stepIds = stepsOf(plan, projectId).map(({ id }) => id);
  return {
    ...plan,
    projects: plan.projects.filter(({ id }) => id !== projectId),
    steps: plan.steps.filter((step) => step.projectId !== projectId),
    ...withoutLinksOf(plan, [projectRef(projectId), ...stepIds.map(stepRef)]),
  };
}

// ----- Steps -----

export function addStep(plan: Plan, step: Step): Plan {
  return { ...plan, steps: [...plan.steps, step] };
}

export function updateStep(plan: Plan, stepId: string, changes: StepChanges): Plan {
  return { ...plan, steps: updateItem(plan.steps, stepId, changes) };
}

/** Refused while the step is blocked: see `canSetStatus`. */
export function setStepStatus(plan: Plan, stepId: string, status: StepStatus): Plan {
  const step = plan.steps.find(({ id }) => id === stepId);
  if (!step || !canSetStatus(plan, step, status)) return plan;
  return { ...plan, steps: updateItem(plan.steps, stepId, { status }) };
}

export function moveSteps(plan: Plan, positions: Map<string, Position>): Plan {
  return { ...plan, steps: moveItems(plan.steps, positions) };
}

export function removeStep(plan: Plan, stepId: string): Plan {
  return {
    ...plan,
    steps: plan.steps.filter(({ id }) => id !== stepId),
    ...withoutLinksOf(plan, [stepRef(stepId)]),
  };
}

// ----- Links -----

/** Between projects, steps of the same project or of different ones, or one and the other. */
export function linkItems(plan: Plan, blocker: ItemRef, blocked: ItemRef): Plan {
  if (!canLinkItems(plan, blocker, blocked)) return plan;
  const list = LINK_LISTS[blocker.type][blocked.type];
  return { ...plan, [list]: [...plan[list], { blockerId: blocker.id, blockedId: blocked.id }] };
}

export function unlinkItems(plan: Plan, blocker: ItemRef, blocked: ItemRef): Plan {
  const list = LINK_LISTS[blocker.type][blocked.type];
  return { ...plan, [list]: withoutLink(plan[list], blocker.id, blocked.id) };
}

export function linkProjects(plan: Plan, blockerId: string, blockedId: string): Plan {
  return linkItems(plan, projectRef(blockerId), projectRef(blockedId));
}

export function unlinkProjects(plan: Plan, blockerId: string, blockedId: string): Plan {
  return unlinkItems(plan, projectRef(blockerId), projectRef(blockedId));
}

export function linkSteps(plan: Plan, blockerId: string, blockedId: string): Plan {
  return linkItems(plan, stepRef(blockerId), stepRef(blockedId));
}

export function unlinkSteps(plan: Plan, blockerId: string, blockedId: string): Plan {
  return unlinkItems(plan, stepRef(blockerId), stepRef(blockedId));
}

// ----- Any item -----

function updateItem<T extends { id: string }>(
  items: T[],
  id: string,
  changes: Partial<NoInfer<T>>,
): T[] {
  return items.map((item) => (item.id === id ? { ...item, ...changes } : item));
}

/** Items already in place are left as they are, so that there is nothing to undo. */
function moveItems<T extends { id: string; position: Position }>(
  items: T[],
  positions: Map<string, Position>,
): T[] {
  return items.map((item) => {
    const position = positions.get(item.id);
    const isMoved = position && (position.x !== item.position.x || position.y !== item.position.y);
    return isMoved ? { ...item, position } : item;
  });
}
