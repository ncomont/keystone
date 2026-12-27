import { expect, test } from 'vitest';
import { budgetOf } from './budget.ts';
import { convertToPlace } from './convertToPlace.ts';
import { planSchema } from './plan.ts';
import { projectStatus } from './status.ts';
import { makeLinks, makePlan, makeProject, makeStep } from './testing.ts';

const plan = makePlan({
  projects: [
    makeProject('trench'),
    makeProject('workshop', { notes: 'North side' }),
    makeProject('garden'),
  ],
  steps: [
    makeStep('duct', 'trench'),
    makeStep('slab', 'workshop', { status: 'done', estimateCents: 1000, paidCents: 1200 }),
    makeStep('walls', 'workshop', { estimateCents: 5000, dueDate: '2027-03-01' }),
    makeStep('power', 'workshop'),
  ],
  projectLinks: makeLinks(['trench', 'workshop'], ['workshop', 'garden'], ['trench', 'garden']),
  stepLinks: makeLinks(['slab', 'walls'], ['slab', 'power'], ['duct', 'power']),
});
const result = convertToPlace(plan, 'workshop');

test('creates the place and turns each step into one of its projects', () => {
  expect(result.places.at(-1)).toMatchObject({ name: 'workshop', notes: 'North side' });
  const moved = result.projects.filter((p) => p.placeId === 'workshop');
  expect(moved.map((p) => p.name)).toEqual(['slab', 'walls', 'power']);
  expect(planSchema.safeParse(result).success).toBe(true);
});

test('keeps costs, progress and dates', () => {
  expect(budgetOf(result.steps)).toEqual(budgetOf(plan.steps));
  const [slab, walls] = result.projects.filter((p) => p.placeId === 'workshop');
  expect(slab && projectStatus(result, slab)).toBe('done');
  expect(walls?.dueDate).toBe('2027-03-01');
});

test('keeps the order of the works, inside and outside the place', () => {
  const expected = makeLinks(
    ['trench', 'garden'],
    ['slab', 'walls'],
    ['slab', 'power'],
    ['trench', 'slab'],
    ['walls', 'garden'],
    ['power', 'garden'],
  );
  expect(result.projectLinks).toHaveLength(expected.length);
  expect(result.projectLinks).toEqual(expect.arrayContaining(expected));
  expect(result.stepLinks).toEqual(makeLinks(['duct', 'power']));
});

test('a project without steps becomes an empty place', () => {
  const empty = convertToPlace(plan, 'garden');
  expect(empty.projects.map(({ id }) => id)).toEqual(['trench', 'workshop']);
  expect(empty.projectLinks).toEqual(makeLinks(['trench', 'workshop']));
});

test('a step that waited for the project now waits for its last steps', () => {
  const waiting = {
    ...plan,
    projectToStepLinks: makeLinks(['workshop', 'duct'], ['garden', 'power']),
  };
  const converted = convertToPlace(
    { ...waiting, projectLinks: [], stepLinks: plan.stepLinks },
    'workshop',
  );
  expect(converted.projectToStepLinks).toEqual(
    makeLinks(['garden', 'power'], ['walls', 'duct'], ['power', 'duct']),
  );
});

test('a step that came before the project now comes before its first steps', () => {
  const waiting = {
    ...plan,
    projectLinks: [],
    stepToProjectLinks: makeLinks(['duct', 'workshop']),
  };
  expect(convertToPlace(waiting, 'workshop').stepToProjectLinks).toEqual(
    makeLinks(['duct', 'slab']),
  );
});
