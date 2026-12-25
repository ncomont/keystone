import type { Position } from './plan.ts';

/** Where to put cards so that they do not cover each other. */

export const CARD_WIDTH = 260;
const HORIZONTAL_SPACING = CARD_WIDTH + 120;
const VERTICAL_SPACING = 340;

interface Placed {
  position: Position;
}

/** How far down to move `added` cards so that they land below the `existing` ones. */
export function offsetBelow(existing: Placed[], added: Placed[]): number {
  if (existing.length === 0 || added.length === 0) return 0;
  const lowest = Math.max(...existing.map(({ position }) => position.y));
  const highest = Math.min(...added.map(({ position }) => position.y));
  return lowest + VERTICAL_SPACING - highest;
}

export function positionBelow(existing: Placed[]): Position {
  return { x: 0, y: offsetBelow(existing, [{ position: { x: 0, y: 0 } }]) };
}

/** To the right of a card, or lower down when that spot is taken. */
export function positionAfter(existing: Placed[], previous: Placed): Position {
  const x = previous.position.x + HORIZONTAL_SPACING;
  let y = previous.position.y;
  const isTaken = () =>
    existing.some(
      ({ position }) =>
        Math.abs(position.x - x) < CARD_WIDTH && Math.abs(position.y - y) < VERTICAL_SPACING,
    );
  while (isTaken()) y += VERTICAL_SPACING;
  return { x, y };
}
