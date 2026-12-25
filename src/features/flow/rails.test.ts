import { expect, test } from 'vitest';
import { makeLinks } from '../../../shared/testing.ts';
import { layOutFlow } from './rails.ts';

/** From top to bottom on the map, in the order given. */
function makeItems(...ids: string[]) {
  return ids.map((id, index) => ({ id, position: { x: 0, y: index * 100 } }));
}

const rail = (lane: number, isPartial = false) => ({ lane, isPartial });

test('puts blockers first, whatever their position on the map', () => {
  const rows = layOutFlow(
    makeItems('tiling', 'sealing', 'plumbing'),
    makeLinks(['plumbing', 'sealing'], ['sealing', 'tiling']),
  );
  expect(rows.map(({ id }) => id)).toEqual(['plumbing', 'sealing', 'tiling']);
  expect(rows.map(({ lane }) => lane)).toEqual([0, 0, 0]);
});

test('makes a second branch join the item both lead to', () => {
  const rows = layOutFlow(
    makeItems('plumbing', 'wiring', 'sealing', 'tiling'),
    makeLinks(['plumbing', 'sealing'], ['wiring', 'tiling'], ['sealing', 'tiling']),
  );
  expect(rows.map(({ id, lane }) => [id, lane])).toEqual([
    ['plumbing', 0],
    ['sealing', 0],
    ['wiring', 1],
    ['tiling', 0],
  ]);
  expect(rows[2]).toMatchObject({ arriving: [], passing: [rail(0)], leaving: [rail(0)] });
  expect(rows[3]).toMatchObject({ arriving: [rail(0)], passing: [], leaving: [] });
});

test('gives a lane to each item that follows', () => {
  const [slab, frame, pipes] = layOutFlow(
    makeItems('slab', 'frame', 'pipes'),
    makeLinks(['slab', 'frame'], ['slab', 'pipes']),
  );
  expect(slab?.leaving).toEqual([rail(0), rail(1)]);
  expect(frame).toMatchObject({ lane: 0, passing: [rail(1)] });
  expect(pipes).toMatchObject({ lane: 1, arriving: [rail(1)] });
});

test('keeps linked items together, and apart from the others', () => {
  const rows = layOutFlow(
    makeItems('roof', 'path', 'bath', 'shed', 'garden'),
    makeLinks(['roof', 'bath']),
  );
  expect(rows.map(({ id }) => id)).toEqual(['roof', 'bath', 'path', 'shed', 'garden']);
  expect(rows.map(({ isApart }) => isApart)).toEqual([false, false, true, false, false]);
});

test('shows every item, even when partial links go round in circles', () => {
  const rows = layOutFlow(makeItems('a', 'b'), [], makeLinks(['a', 'b'], ['b', 'a']));
  expect(rows.map(({ id }) => id)).toEqual(['a', 'b']);
});

test('ignores links with items that are not shown', () => {
  const [row] = layOutFlow(makeItems('duct'), makeLinks(['trench', 'duct'], ['duct', 'power']));
  expect(row).toMatchObject({ arriving: [], leaving: [] });
});
