import {
  PLACE_COLORS,
  type Place,
  type Plan,
  type Position,
  type Project,
  type Step,
} from './plan.ts';

/** New items, with everything still to fill in. */

export function createPlace(plan: Plan): Place {
  return { id: crypto.randomUUID(), name: '', notes: '', color: nextColor(plan) };
}

export function createProject(placeId: string, position: Position): Project {
  return { id: crypto.randomUUID(), placeId, name: '', notes: '', dueDate: null, position };
}

export function createStep(projectId: string, position: Position): Step {
  return {
    id: crypto.randomUUID(),
    projectId,
    name: '',
    notes: '',
    status: 'todo',
    estimateCents: null,
    paidCents: null,
    dueDate: null,
    durationDays: null,
    position,
  };
}

/** A color no other place has, as long as there are some left. */
export function nextColor(plan: Plan): Place['color'] {
  const used = new Set(plan.places.map((place) => place.color));
  return (
    PLACE_COLORS.find((color) => !used.has(color)) ??
    PLACE_COLORS[plan.places.length % PLACE_COLORS.length] ??
    'ocean'
  );
}
