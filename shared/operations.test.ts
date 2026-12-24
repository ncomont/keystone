import { expect, test } from 'vitest';
import {
  linkProjects,
  removePlace,
  removeProject,
  removeStep,
  setStepStatus,
  updateStep,
} from './operations.ts';
import { planSchema } from './plan.ts';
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
