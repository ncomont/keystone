import { expect, test } from 'vitest';
import { drawArrow } from './arrow.ts';

test.each([
  ['level cards', { x: 100, y: 0 }],
  ['a card much lower and close', { x: 60, y: 400 }],
  ['a card further left', { x: -300, y: 100 }],
])('arrives horizontally, just before %s', (_label, to) => {
  const { line } = drawArrow({ x: 0, y: 0 }, to);
  const [, curveEnd, tip] = /([-\d.,]+) L([-\d.,]+)$/.exec(line) ?? [];
  const [endX, endY] = (curveEnd ?? '').split(',').map(Number);
  const [tipX, tipY] = (tip ?? '').split(',').map(Number);
  expect([endY, tipY]).toEqual([to.y, to.y]);
  expect(endX).toBeLessThan(tipX ?? 0);
  expect(tipX).toBeLessThan(to.x);
});
