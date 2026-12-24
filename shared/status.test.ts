import { expect, test } from 'vitest';
import type { Plan, StepStatus } from './plan.ts';
import { availableSteps, canSetStatus, partialLinks, projectStatus, stepStatus } from './status.ts';
import { makeLinks, makePlan, makeProject, makeStep } from './testing.ts';

function statuses(plan: Plan) {
  return {
    ...Object.fromEntries(plan.projects.map((p) => [p.id, projectStatus(plan, p)])),
    ...Object.fromEntries(plan.steps.map((s) => [s.id, stepStatus(plan, s)])),
  };
}

test('a project and its steps wait until the blocking project is done', () => {
  const planWith = (status: StepStatus) =>
    makePlan({
      projects: [makeProject('trench'), makeProject('terrace')],
      steps: [makeStep('dig', 'trench', { status }), makeStep('slab', 'terrace')],
      projectLinks: makeLinks(['trench', 'terrace']),
    });
  expect(statuses(planWith('in_progress'))).toMatchObject({ terrace: 'blocked', slab: 'blocked' });
  expect(statuses(planWith('done'))).toMatchObject({ terrace: 'ready', slab: 'ready' });
});

test('a project without steps still blocks the next one', () => {
  const plan = makePlan({
    projects: [makeProject('trench'), makeProject('terrace')],
    projectLinks: makeLinks(['trench', 'terrace']),
  });
  expect(statuses(plan)).toEqual({ trench: 'ready', terrace: 'blocked' });
});

test('steps become available one after the other', () => {
  const planWith = (status: StepStatus) =>
    makePlan({
      projects: [makeProject('bathroom')],
      steps: [
        makeStep('tiling', 'bathroom'),
        makeStep('sealing', 'bathroom'),
        makeStep('plumbing', 'bathroom', { status }),
      ],
      stepLinks: makeLinks(['plumbing', 'sealing'], ['sealing', 'tiling']),
    });
  const available = (plan: Plan) => availableSteps(plan, 'bathroom').map(({ id }) => id);
  expect(available(planWith('todo'))).toEqual(['plumbing']);
  expect(available(planWith('done'))).toEqual(['sealing']);
  expect(statuses(planWith('done')).bathroom).toBe('in_progress');
});

test('a step waits for a step of another project, not for the whole project', () => {
  const planWith = (status: StepStatus) =>
    makePlan({
      projects: [makeProject('path'), makeProject('workshop')],
      steps: [
        makeStep('duct', 'path', { status }),
        makeStep('gravel', 'path'),
        makeStep('power', 'workshop'),
      ],
      stepLinks: makeLinks(['duct', 'power']),
    });
  expect(statuses(planWith('todo'))).toMatchObject({ power: 'blocked', workshop: 'blocked' });
  expect(statuses(planWith('done'))).toMatchObject({ power: 'ready', workshop: 'ready' });

  const plan = planWith('todo');
  expect(partialLinks(plan)).toEqual(makeLinks(['path', 'workshop']));
  const fullyLinked = { ...plan, projectLinks: makeLinks(['path', 'workshop']) };
  expect(partialLinks(fullyLinked)).toEqual([]);
});

test.each([
  ['todo', { in_progress: false, done: false }],
  ['in_progress', { in_progress: true, done: false }],
  ['done', { in_progress: true, done: true }],
] as const)('when what blocks a step is %s, limits its status', (blockerStatus, expected) => {
  const betweenSteps = makePlan({
    projects: [makeProject('bathroom')],
    steps: [
      makeStep('tiling', 'bathroom'),
      makeStep('sealing', 'bathroom', { status: blockerStatus }),
    ],
    stepLinks: makeLinks(['sealing', 'tiling']),
  });
  const betweenProjects = makePlan({
    projects: [makeProject('bathroom'), makeProject('trench')],
    steps: [makeStep('tiling', 'bathroom'), makeStep('dig', 'trench', { status: blockerStatus })],
    projectLinks: makeLinks(['trench', 'bathroom']),
  });
  for (const plan of [betweenSteps, betweenProjects]) {
    const tiling = makeStep('tiling', 'bathroom');
    expect({
      in_progress: canSetStatus(plan, tiling, 'in_progress'),
      done: canSetStatus(plan, tiling, 'done'),
    }).toEqual(expected);
    expect(canSetStatus(plan, tiling, 'todo')).toBe(true);
  }
});
