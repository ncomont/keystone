import { expect, test } from 'vitest';
import { makePlan } from '../../shared/testing.ts';
import { type HistoryEntry, recordChange } from './history.ts';

const [first, second, third] = [makePlan({}), makePlan({}), makePlan({})];

function plansOf(history: HistoryEntry[]) {
  return history.map(({ previousPlan }) => previousPlan);
}

test('keeps every separate change', () => {
  const history = recordChange([], first, undefined, 0);
  expect(plansOf(recordChange(history, second, undefined, 5000))).toEqual([first, second]);
});

test('undoes typing as a whole, however long it lasts', () => {
  let history = recordChange([], first, undefined, 0);
  history = recordChange(history, second, undefined, 800);
  history = recordChange(history, third, undefined, 1600);
  expect(history).toHaveLength(1);
  expect(history[0]?.previousPlan).toBe(first);
});

test('never merges a deletion with what comes just before or after', () => {
  let history = recordChange([], first, undefined, 0);
  history = recordChange(history, second, 'Deleted “Tiling”', 100);
  history = recordChange(history, third, undefined, 200);
  expect(history.map(({ label }) => label)).toEqual([undefined, 'Deleted “Tiling”', undefined]);
});

test('forgets the oldest changes', () => {
  let history: HistoryEntry[] = [];
  for (let i = 0; i < 150; i++) history = recordChange(history, first, undefined, i * 5000);
  expect(history).toHaveLength(100);
});
