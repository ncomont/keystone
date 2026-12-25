import { graphlib, layout } from '@dagrejs/dagre';
import type { Link, Position } from '../../../shared/plan.ts';

/** Used until the real height of a card is measured. */
export const TYPICAL_CARD_HEIGHT = 240;

export interface Box {
  id: string;
  /** Top-left corner. */
  position: Position;
  width: number;
  height: number;
}

/**
 * Places cards from left to right in the order they can be carried out. The group keeps its
 * top-left corner, so arranging one place does not move it onto the others.
 */
export function arrange(boxes: Box[], links: Link[]): Map<string, Position> {
  const graph = new graphlib.Graph();
  graph.setGraph({ rankdir: 'LR', nodesep: 44, ranksep: 100 });
  graph.setDefaultEdgeLabel(() => ({}));
  for (const { id, width, height } of boxes) graph.setNode(id, { width, height });
  for (const { blockerId, blockedId } of links) graph.setEdge(blockerId, blockedId);
  layout(graph);

  const arranged = boxes.map(({ id, width, height }) => {
    const center: Position = graph.node(id);
    return { id, position: { x: center.x - width / 2, y: center.y - height / 2 } };
  });
  const before = topLeft(boxes);
  const after = topLeft(arranged);
  return new Map(
    arranged.map(({ id, position }) => [
      id,
      { x: position.x - after.x + before.x, y: position.y - after.y + before.y },
    ]),
  );
}

function topLeft(items: { position: Position }[]): Position {
  return {
    x: Math.min(...items.map(({ position }) => position.x)),
    y: Math.min(...items.map(({ position }) => position.y)),
  };
}
