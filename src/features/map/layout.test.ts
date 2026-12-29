import { expect, test } from 'vitest';
import { makeLinks } from '../../../shared/testing.ts';
import { arrangeInOrder } from './layout.ts';

test('places each card to the right of what blocks it, without moving the group', () => {
  const boxes = ['tiling', 'plumbing', 'sealing'].map((id) => ({
    id,
    position: { x: 50, y: 400 },
    width: 280,
    height: 200,
  }));
  const arranged = arrangeInOrder(boxes, makeLinks(['plumbing', 'sealing'], ['sealing', 'tiling']));
  const fromLeftToRight = arranged.toSorted((a, b) => a.position.x - b.position.x);
  expect(fromLeftToRight.map(({ id }) => id)).toEqual(['plumbing', 'sealing', 'tiling']);
  expect(fromLeftToRight[0]?.position).toEqual({ x: 50, y: 400 });
});
