import type { Link, Plan, Project, Step } from './plan.ts';

/** Builders for tests: only spell out what the test is about. */

/** [blocker, blocked] */
type Pair = [string, string];

export function makeLinks(...pairs: Pair[]): Link[] {
  return pairs.map(([blockerId, blockedId]) => ({ blockerId, blockedId }));
}

export function makeProject(id: string, changes: Partial<Project> = {}): Project {
  return {
    id,
    placeId: 'house',
    name: id,
    notes: '',
    dueDate: null,
    position: { x: 0, y: 0 },
    ...changes,
  };
}

export function makeStep(id: string, projectId: string, changes: Partial<Step> = {}): Step {
  return {
    id,
    projectId,
    name: id,
    notes: '',
    status: 'todo',
    estimateCents: null,
    paidCents: null,
    dueDate: null,
    durationDays: null,
    position: { x: 0, y: 0 },
    ...changes,
  };
}

export function makePlan(content: Partial<Plan>): Plan {
  return {
    places: [{ id: 'house', name: 'House', notes: '', color: 'clay' }],
    projects: [],
    steps: [],
    projectLinks: [],
    stepLinks: [],
    projectToStepLinks: [],
    stepToProjectLinks: [],
    ...content,
  };
}
