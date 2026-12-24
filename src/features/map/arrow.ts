import type { Position } from '../../../shared/plan.ts';

/** Between the tip and the card, so that they do not touch. */
const GAP = 5;
/** Straight part before the tip, so that it always points in the direction of the line. */
const STRAIGHT_END = 14;
const HEAD_SIZE = 6;
/** How far the line leaves and arrives horizontally, even between cards close to each other. */
const MIN_BEND = 40;

export interface Arrow {
  line: string;
  head: string;
  middle: Position;
}

/** An arrow from the right side of a card to the left side of another. */
export function drawArrow(from: Position, to: Position): Arrow {
  const tip = { x: to.x - GAP, y: to.y };
  const curveEnd = { x: tip.x - STRAIGHT_END, y: to.y };
  const distance = Math.hypot(curveEnd.x - from.x, curveEnd.y - from.y);
  const bend = Math.max(Math.abs(curveEnd.x - from.x) / 2, Math.min(MIN_BEND, distance / 2));
  const [bend1, bend2] = [from.x + bend, curveEnd.x - bend];

  return {
    line: `M${from.x},${from.y} C${bend1},${from.y} ${bend2},${to.y} ${curveEnd.x},${to.y} L${tip.x},${tip.y}`,
    head: `M${tip.x - HEAD_SIZE},${tip.y - HEAD_SIZE} L${tip.x},${tip.y} L${tip.x - HEAD_SIZE},${tip.y + HEAD_SIZE}`,
    middle: { x: (from.x + curveEnd.x) / 2, y: (from.y + to.y) / 2 },
  };
}
