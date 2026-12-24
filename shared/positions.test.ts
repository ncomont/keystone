import { expect, test } from 'vitest';
import { positionAfter, positionBelow } from './positions.ts';

const at = (x: number, y: number) => ({ position: { x, y } });

test('starts at the origin, then goes below the lowest card', () => {
  expect(positionBelow([])).toEqual({ x: 0, y: 0 });
  expect(positionBelow([at(0, 0), at(500, 300)]).y).toBeGreaterThan(300);
});

test('several cards following the same one are stacked', () => {
  const previous = at(0, 0);
  const first = { position: positionAfter([previous], previous) };
  const second = { position: positionAfter([previous, first], previous) };
  expect(first.position.x).toBeGreaterThan(0);
  expect(first.position.y).toBe(0);
  expect(second.position.x).toBe(first.position.x);
  expect(second.position.y).toBeGreaterThan(0);
});
