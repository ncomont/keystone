import { expect, test } from 'vitest';
import { makeLinks } from '../../../shared/testing.ts';
import { arrangeToFillScreen } from './fillScreen.ts';
import type { Box } from './layout.ts';

const LANDSCAPE = { width: 1440, height: 800 };
const PORTRAIT = { width: 744, height: 1000 };

function makeBoxes(count: number): Box[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `${index}`,
    position: { x: 50, y: 400 },
    width: 260,
    height: 150 + (index % 3) * 30,
  }));
}

/** From left to right, the ids in each column. */
function columnsOf(boxes: Box[]): string[][] {
  const columns = Map.groupBy(boxes, ({ position }) => position.x);
  return [...columns]
    .sort(([a], [b]) => a - b)
    .map(([, column]) => column.map(({ id }) => id).sort());
}

function overlap(a: Box, b: Box): boolean {
  return (
    a.position.x < b.position.x + b.width &&
    b.position.x < a.position.x + a.width &&
    a.position.y < b.position.y + b.height &&
    b.position.y < a.position.y + a.height
  );
}

test('spreads unrelated cards evenly, in the proportions of the screen', () => {
  const sizes = (screen: typeof LANDSCAPE) =>
    columnsOf(arrangeToFillScreen(makeBoxes(12), [], screen)).map((column) => column.length);
  expect(sizes(LANDSCAPE)).toEqual([3, 3, 3, 3]);
  expect(sizes(PORTRAIT)).toEqual([6, 6]);
});

test('keeps arrows going to the right, and linked cards next to each other', () => {
  const links = makeLinks(['0', '1'], ['1', '2'], ['3', '4']);
  const columns = columnsOf(arrangeToFillScreen(makeBoxes(12), links, LANDSCAPE));
  const columnOf = (id: string) => columns.findIndex((column) => column.includes(id));
  for (const { blockerId, blockedId } of links) {
    expect(columnOf(blockedId)).toBe(columnOf(blockerId) + 1);
  }
});

test('never puts a card on another, nor moves the group', () => {
  const links = makeLinks(['0', '1'], ['0', '2'], ['1', '5'], ['2', '5'], ['7', '3']);
  const arranged = arrangeToFillScreen(makeBoxes(10), links, LANDSCAPE);
  const overlapping = arranged.filter((box) =>
    arranged.some((other) => other !== box && overlap(box, other)),
  );
  expect(overlapping).toEqual([]);
  expect(Math.min(...arranged.map(({ position }) => position.x))).toBe(50);
  expect(Math.min(...arranged.map(({ position }) => position.y))).toBe(400);
});

test('accepts projects that wait for each other through different steps', () => {
  const links = makeLinks(['0', '1'], ['1', '0']);
  expect(arrangeToFillScreen(makeBoxes(4), links, LANDSCAPE)).toHaveLength(4);
});

test('gives the same result when used again', () => {
  const links = makeLinks(['0', '1'], ['3', '4']);
  const once = arrangeToFillScreen(makeBoxes(9), links, LANDSCAPE);
  expect(arrangeToFillScreen(once, links, LANDSCAPE)).toEqual(once);
});
