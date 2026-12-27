import { expect, test } from 'vitest';
import { projectRef, stepRef } from './links.ts';
import { canLinkItems, canLinkProjects, canLinkSteps } from './precedence.ts';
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

test('a step can wait for a whole project, but not for its own nor for one that waits for it', () => {
  expect(canLinkItems(plan, projectRef('path'), stepRef('power'))).toBe(true);
  expect(canLinkItems(plan, projectRef('workshop'), stepRef('power'))).toBe(false);
  expect(canLinkItems(linked, projectRef('workshop'), stepRef('duct'))).toBe(false);

  const waiting = { ...plan, projectToStepLinks: makeLinks(['path', 'power']) };
  expect(canLinkItems(waiting, projectRef('path'), stepRef('power'))).toBe(false);
  expect(canLinkSteps(waiting, 'power', 'gravel')).toBe(false);
  expect(canLinkSteps(waiting, 'walls', 'gravel')).toBe(true);
  expect(canLinkProjects(waiting, 'workshop', 'path')).toBe(false);
});

test('a project can wait for a step of another one, but not for its own nor for one that waits for it', () => {
  expect(canLinkItems(plan, stepRef('duct'), projectRef('workshop'))).toBe(true);
  expect(canLinkItems(plan, stepRef('power'), projectRef('workshop'))).toBe(false);
  expect(canLinkItems(linked, stepRef('power'), projectRef('path'))).toBe(false);

  const waiting = { ...plan, stepToProjectLinks: makeLinks(['duct', 'workshop']) };
  expect(canLinkSteps(waiting, 'walls', 'duct')).toBe(false);
  expect(canLinkSteps(waiting, 'walls', 'gravel')).toBe(true);
});
