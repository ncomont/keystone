import { expect, test } from 'vitest';
import { projectRef, stepRef } from './links.ts';
import {
  linkItems,
  linkProjects,
  moveProjects,
  removePlace,
  removeProject,
  removeStep,
  setStepStatus,
  unlinkItems,
  updateStep,
} from './operations.ts';
import { hasSameItems, planSchema } from './plan.ts';
import { makeLinks, makePlan, makeProject, makeStep } from './testing.ts';

const plan = makePlan({
  projects: [makeProject('a'), makeProject('b'), makeProject('c')],
  steps: [makeStep('s', 'a'), makeStep('t', 'b'), makeStep('u', 'c')],
  projectLinks: makeLinks(['a', 'b'], ['a', 'c']),
  stepLinks: makeLinks(['s', 't'], ['s', 'u']),
});

test('removing a project removes its steps and every link with them', () => {
  const result = removeProject(plan, 'b');
  expect(result.projects.map(({ id }) => id)).toEqual(['a', 'c']);
  expect(result.steps.map(({ id }) => id)).toEqual(['s', 'u']);
  expect(result.projectLinks).toEqual(makeLinks(['a', 'c']));
  expect(result.stepLinks).toEqual(makeLinks(['s', 'u']));
});

test('removing a step removes its links', () => {
  expect(removeStep(plan, 'u').stepLinks).toEqual(makeLinks(['s', 't']));
});

test('a forbidden link leaves the plan unchanged', () => {
  expect(linkProjects(plan, 'b', 'a')).toBe(plan);
});

test('updating a step does not mutate the original plan', () => {
  expect(updateStep(plan, 's', { notes: 'Call first' }).steps[0]?.notes).toBe('Call first');
  expect(plan.steps[0]?.notes).toBe('');
});

test('moving cards to where they already are changes nothing', () => {
  const moveTo = (x: number) => moveProjects(plan, new Map([['a', { x, y: 0 }]]));
  expect(hasSameItems(moveTo(0), plan)).toBe(true);
  expect(hasSameItems(moveTo(10), plan)).toBe(false);
});

test('only an empty place can be removed, and never the last one', () => {
  const land = { id: 'land', name: 'Land', notes: '', color: 'moss' } as const;
  const twoPlaces = { ...plan, places: [...plan.places, land] };
  expect(removePlace(twoPlaces, 'house')).toBe(twoPlaces);
  expect(removePlace(twoPlaces, 'land').places).toEqual(plan.places);
  expect(removePlace(makePlan({}), 'house').places).toHaveLength(1);
});

test('refuses data that refers to a missing place or project', () => {
  expect(planSchema.safeParse(plan).success).toBe(true);
  const lostProject = makePlan({ projects: [makeProject('a', { placeId: 'unknown' })] });
  expect(planSchema.safeParse(lostProject).success).toBe(false);
  expect(planSchema.safeParse(makePlan({ steps: [makeStep('s', 'unknown')] })).success).toBe(false);
});

test('a blocked step cannot be marked as done', () => {
  expect(setStepStatus(plan, 't', 'done')).toBe(plan);
  expect(setStepStatus(plan, 's', 'done').steps[0]?.status).toBe('done');
});

test('links between a project and a step go with either of them', () => {
  // The step `a` has the same id as a project, as after turning a project into a place.
  const linked = makePlan({
    projects: [makeProject('a'), makeProject('b')],
    steps: [makeStep('a', 'a'), makeStep('t', 'b')],
    projectToStepLinks: makeLinks(['a', 't']),
  });
  expect(removeStep(linked, 'a').projectToStepLinks).toEqual(makeLinks(['a', 't']));
  expect(removeStep(linked, 't').projectToStepLinks).toEqual([]);
  expect(removeProject(linked, 'a').projectToStepLinks).toEqual([]);
  expect(removeProject(linked, 'b').projectToStepLinks).toEqual([]);
});

test('links and unlinks a project and a step, in both directions', () => {
  const [a, t] = [projectRef('a'), stepRef('t')];
  const free = { ...plan, projectLinks: [], stepLinks: [] };
  expect(linkItems(free, a, t).projectToStepLinks).toEqual(makeLinks(['a', 't']));
  expect(linkItems(free, t, a).stepToProjectLinks).toEqual(makeLinks(['t', 'a']));
  expect(unlinkItems(linkItems(free, t, a), t, a)).toEqual(free);
  expect(removeStep(linkItems(free, t, a), 't').stepToProjectLinks).toEqual([]);
});
