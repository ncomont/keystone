import { expect, test } from 'vitest';
import { canLinkProjects, canLinkSteps } from './precedence.ts';
import { makeLinks, makePlan, makeProject, makeStep } from './testing.ts';

const plan = makePlan({
  projects: [makeProject('path'), makeProject('workshop')],
  steps: [
    makeStep('duct', 'path'),
    makeStep('gravel', 'path'),
    makeStep('walls', 'workshop'),
    makeStep('power', 'workshop'),
  ],
  stepLinks: makeLinks(['duct', 'gravel'], ['walls', 'power']),
});
const linked = { ...plan, stepLinks: [...plan.stepLinks, ...makeLinks(['duct', 'power'])] };

test('a step can wait for a step of another project', () => {
  expect(canLinkSteps(plan, 'duct', 'power')).toBe(true);
  expect(canLinkSteps(linked, 'duct', 'power')).toBe(false);
});

test('two projects can wait for each other as long as their steps do not', () => {
  expect(canLinkSteps(linked, 'walls', 'gravel')).toBe(true);
  expect(canLinkSteps(linked, 'power', 'duct')).toBe(false);
});

test('refuses a deadlock spanning steps and projects', () => {
  expect(canLinkProjects(linked, 'workshop', 'path')).toBe(false);
  expect(canLinkProjects(linked, 'path', 'workshop')).toBe(true);
  const ordered = { ...plan, projectLinks: makeLinks(['path', 'workshop']) };
  expect(canLinkSteps(ordered, 'walls', 'gravel')).toBe(false);
});
