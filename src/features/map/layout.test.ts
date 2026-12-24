import { expect, test } from 'vitest';
import { makeLinks } from '../../../shared/testing.ts';
import { arrange } from './layout.ts';

test('places each card to the right of what blocks it, without moving the group', () => {
  const boxes = ['tiling', 'plumbing', 'sealing'].map((id) => ({
    id,
    position: { x: 50, y: 400 },
    width: 280,
    height: 200,
  }));
  const positions = arrange(boxes, makeLinks(['plumbing', 'sealing'], ['sealing', 'tiling']));
  const fromLeftToRight = [...positions].sort(([, a], [, b]) => a.x - b.x).map(([id]) => id);
  expect(fromLeftToRight).toEqual(['plumbing', 'sealing', 'tiling']);
  expect(positions.get('plumbing')).toEqual({ x: 50, y: 400 });
});
