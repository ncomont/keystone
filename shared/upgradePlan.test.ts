import { expect, test } from 'vitest';
import { makePlan, makeProject } from './testing.ts';
import { upgradePlan } from './upgradePlan.ts';

const plan = makePlan({ projects: [makeProject('roof')] });

test('leaves a plan of the current version as it is', () => {
  expect(upgradePlan(plan, 3, {}, 3)).toEqual(plan);
});

test('goes through every version in order', () => {
  const upgrades = {
    1: ({ works }: { works: unknown }) => ({ jobs: works }),
    2: ({ jobs }: { jobs: unknown }) => ({ ...plan, projects: jobs }),
  };
  expect(upgradePlan({ works: plan.projects }, 1, upgrades, 3)).toEqual(plan);
});

test('refuses a version without an upgrade, or newer than the app', () => {
  expect(() => upgradePlan(plan, 1, {}, 3)).toThrow('No upgrade exists from format 1');
  expect(() => upgradePlan(plan, 4, {}, 3)).toThrow('newer than this app');
});

test('refuses an upgrade that gives an invalid plan', () => {
  expect(() => upgradePlan(plan, 2, { 2: () => ({}) }, 3)).toThrow();
});

test('version 2 had no links between a project and a step', () => {
  const { projectToStepLinks, stepToProjectLinks, ...version2 } = plan;
  expect(upgradePlan(version2, 2)).toEqual(plan);
});
