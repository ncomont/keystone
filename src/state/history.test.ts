import { expect, test } from 'vitest';
import { makePlan } from '../../shared/testing.ts';
import { type HistoryEntry, recordChange, redo, undo } from './history.ts';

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

test('does again what was undone, in the same order', () => {
  let history = recordChange([], first, undefined, 0);
  history = recordChange(history, second, 'Deleted “Tiling”', 5000);
  const start = { plan: third, history, undone: [] };

  const undoneOnce = undo(start);
  const undoneTwice = undoneOnce && undo(undoneOnce);
  expect(undoneTwice?.plan).toBe(first);
  expect(undoneTwice && undo(undoneTwice)).toBeNull();

  const redoneOnce = undoneTwice && redo(undoneTwice);
  expect(redoneOnce).toEqual(undoneOnce);
  expect(redoneOnce && redo(redoneOnce)).toEqual(start);
});

test('has nothing to do again before an undo', () => {
  expect(redo({ plan: first, history: [], undone: [] })).toBeNull();
});
