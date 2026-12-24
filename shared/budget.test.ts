import { expect, test } from 'vitest';
import { budgetOf } from './budget.ts';
import { makeStep } from './testing.ts';

test('uses the estimate until a step is done, then what was paid', () => {
  const steps = [
    makeStep('a', 'roof', { status: 'done', estimateCents: 1000, paidCents: 800 }),
    makeStep('b', 'roof', { status: 'in_progress', estimateCents: 1000, paidCents: 300 }),
  ];
  expect(budgetOf(steps)).toEqual({ forecastCents: 1800, paidCents: 1100, unpricedSteps: 0 });
});

test('raises the forecast as soon as payments exceed the estimate', () => {
  const step = makeStep('a', 'roof', { estimateCents: 1000, paidCents: 1500 });
  expect(budgetOf([step]).forecastCents).toBe(1500);
});

test('counts steps without any price, but not free ones', () => {
  const steps = [makeStep('a', 'roof'), makeStep('b', 'roof', { estimateCents: 0 })];
  expect(budgetOf(steps).unpricedSteps).toBe(1);
});
