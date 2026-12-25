import { expect, test } from 'vitest';
import { draftsCreated, leaveDrafts, withoutEmptyDrafts } from './drafts.ts';
import type { Step } from './plan.ts';
import { makeLinks, makePlan, makeProject, makeStep } from './testing.ts';

const roof = makeProject('roof');
const blank = makeProject('new', { name: '' });
const nextBlank = makeProject('next', { name: '' });

test('only what was created empty is a draft', () => {
  const before = makePlan({ projects: [roof] });
  const after = makePlan({
    projects: [roof, blank, makeProject('titled')],
    projectLinks: makeLinks(['roof', 'new']),
  });
  expect(draftsCreated(before, after)).toEqual([{ id: 'new', linkCount: 1 }]);
});

test('an empty project is not saved, nor the link it came with', () => {
  const plan = makePlan({ projects: [roof, blank], projectLinks: makeLinks(['roof', 'new']) });
  expect(withoutEmptyDrafts(plan, [{ id: 'new', linkCount: 1 }])).toEqual(
    makePlan({ projects: [roof] }),
  );
});

test('a project is saved once it has steps, or a link drawn on purpose', () => {
  const drafts = [{ id: 'new', linkCount: 0 }];
  const withStep = makePlan({ projects: [blank], steps: [makeStep('tiles', 'new')] });
  const linked = makePlan({ projects: [roof, blank], projectLinks: makeLinks(['roof', 'new']) });
  expect(withoutEmptyDrafts(withStep, drafts)).toBe(withStep);
  expect(withoutEmptyDrafts(linked, drafts)).toBe(linked);
});

test('an empty step does not make its project worth saving', () => {
  const plan = makePlan({ projects: [blank], steps: [makeStep('tiles', 'new', { name: '' })] });
  const drafts = [
    { id: 'new', linkCount: 0 },
    { id: 'tiles', linkCount: 0 },
  ];
  expect(withoutEmptyDrafts(plan, drafts)).toEqual(makePlan({}));
});

test.each<Partial<Step>>([
  { name: 'Tiles' },
  { notes: 'Blue' },
  { status: 'in_progress' },
  { estimateCents: 0 },
  { paidCents: 100 },
  { dueDate: '2027-01-31' },
  { durationDays: 2 },
])('a step is saved once it has %o', (changes) => {
  const drafts = [{ id: 'new', linkCount: 0 }];
  const step = makeStep('new', 'roof', { name: ' ' });
  const planWith = (step: Step) => makePlan({ projects: [roof], steps: [step] });
  expect(withoutEmptyDrafts(planWith(step), drafts).steps).toEqual([]);
  expect(withoutEmptyDrafts(planWith({ ...step, ...changes }), drafts).steps).toHaveLength(1);
});

test('leaves the plan alone when the draft is already gone', () => {
  const plan = makePlan({ projects: [roof] });
  expect(withoutEmptyDrafts(plan, [{ id: 'new', linkCount: 0 }])).toBe(plan);
});

test('leaving drops an empty draft and settles a filled one', () => {
  const plan = makePlan({ projects: [roof, blank] });
  const drafts = [
    { id: 'roof', linkCount: 0 },
    { id: 'new', linkCount: 0 },
  ];
  expect(leaveDrafts(plan, drafts, ['roof', 'new'])).toEqual({
    plan: makePlan({ projects: [roof] }),
    drafts: [],
  });
});

test('leaving one draft keeps the others', () => {
  const plan = makePlan({ projects: [blank, nextBlank] });
  const drafts = [
    { id: 'new', linkCount: 0 },
    { id: 'next', linkCount: 0 },
  ];
  expect(leaveDrafts(plan, drafts, ['new'])).toEqual({
    plan: makePlan({ projects: [nextBlank] }),
    drafts: [{ id: 'next', linkCount: 0 }],
  });
});

test('an empty draft waits for the empty one that follows it', () => {
  const plan = makePlan({
    projects: [blank, nextBlank],
    projectLinks: makeLinks(['new', 'next']),
  });
  const drafts = [
    { id: 'new', linkCount: 0 },
    { id: 'next', linkCount: 1 },
  ];
  expect(leaveDrafts(plan, drafts, ['new'])).toEqual({ plan, drafts });
  expect(leaveDrafts(plan, drafts, ['new', 'next'])).toEqual({ plan: makePlan({}), drafts: [] });
});
