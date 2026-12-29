import { graphlib, layout } from '@dagrejs/dagre';
import type { Link, Position } from '../../../shared/plan.ts';

/** Used until the real height of a card is measured. */
export const TYPICAL_CARD_HEIGHT = 240;

/** Between cards above each other. */
export const ROW_GAP = 44;
/** Between cards side by side, with enough room for arrows. */
export const COLUMN_GAP = 100;

export interface Box {
  id: string;
  /** Top-left corner. */
  position: Position;
  width: number;
  height: number;
}

/** From left to right in the order they can be carried out. */
export function arrangeInOrder(boxes: Box[], links: Link[]): Box[] {
  const graph = new graphlib.Graph();
  graph.setGraph({ rankdir: 'LR', nodesep: ROW_GAP, ranksep: COLUMN_GAP });
  graph.setDefaultEdgeLabel(() => ({}));
  for (const { id, width, height } of boxes) graph.setNode(id, { width, height });
  for (const { blockerId, blockedId } of links) graph.setEdge(blockerId, blockedId);
  layout(graph);

  const arranged = boxes.map((box) => {
    const center: Position = graph.node(box.id);
    return {
      ...box,
      position: { x: center.x - box.width / 2, y: center.y - box.height / 2 },
    };
  });
  return keepCorner(boxes, arranged);
}

/**
 * The cards at their new place, in the order they were given. The group keeps its top-left corner,
 * so that arranging one place does not move it onto the others.
 */
export function keepCorner(before: Box[], after: Box[]): Box[] {
  const from = topLeft(after);
  const to = topLeft(before);
  const placed = new Map(after.map(({ id, position }) => [id, position]));
  return before.map((box) => {
    const { x, y } = placed.get(box.id) ?? box.position;
    return { ...box, position: { x: x - from.x + to.x, y: y - from.y + to.y } };
  });
}

function topLeft(boxes: Box[]): Position {
  return {
    x: Math.min(...boxes.map(({ position }) => position.x)),
    y: Math.min(...boxes.map(({ position }) => position.y)),
  };
}
