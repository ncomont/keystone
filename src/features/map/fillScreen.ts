import type { Link } from '../../../shared/plan.ts';
import { arrangeInOrder, type Box, COLUMN_GAP, keepCorner, ROW_GAP } from './layout.ts';

/** Cards from top to bottom, in columns from left to right. */
type Columns = Box[][];

export interface Size {
  width: number;
  height: number;
}

/** What makes an arrangement ugly, compared with one more pixel of arrow. */
const COST = {
  /** An arrow that does not go to the right. */
  backwards: 10_000,
  /** An arrow that passes behind a card. */
  hidden: 600,
  /** Columns of different heights. */
  uneven: 2,
};

/**
 * Balanced columns, centered on each other, whose outline has the proportions of the screen. Linked
 * cards stay close, and arrows still go to the right.
 *
 * Groups of linked cards are placed one by one, the biggest first, each where it looks best. Cards
 * are then moved one at a time, as long as it looks better.
 */
export function arrangeToFillScreen(boxes: Box[], links: Link[], screen: Size): Box[] {
  const groups = linkedGroups(boxes, links)
    .map((group) => toColumns(arrangeInOrder(group, linksAmong(group, links))))
    .sort((a, b) => b.flat().length - a.flat().length);
  const longest = Math.max(...groups.map((group) => group.length));
  const empty: Columns = Array.from({ length: bestColumnCount(boxes, longest, screen) }, () => []);
  const start = groups.reduce((columns, group) => addGroup(columns, group, links), empty);
  return keepCorner(boxes, placeColumns(improve(start, links)));
}

/** Cards linked to each other, directly or not. A card without links is a group of its own. */
function linkedGroups(boxes: Box[], links: Link[]): Box[][] {
  let groups = boxes.map((box) => [box]);
  for (const { blockerId, blockedId } of links) {
    const isJoined = (group: Box[]) => group.some(({ id }) => id === blockerId || id === blockedId);
    const joined = groups.filter(isJoined).flat();
    groups = [...groups.filter((group) => !isJoined(group)), joined];
  }
  return groups;
}

function linksAmong(boxes: Box[], links: Link[]): Link[] {
  const ids = new Set(boxes.map(({ id }) => id));
  return links.filter(({ blockerId, blockedId }) => ids.has(blockerId) && ids.has(blockedId));
}

/** Above or below what is already there, as far left or right as it looks best. */
function addGroup(columns: Columns, group: Columns, links: Link[]): Columns {
  const candidates = Array.from({ length: columns.length - group.length + 1 }, (_, offset) => {
    const added = columns.map((_, index) => group[index - offset] ?? []);
    return [
      columns.map((column, index) => [...column, ...(added[index] ?? [])]),
      columns.map((column, index) => [...(added[index] ?? []), ...column]),
    ];
  }).flat();
  return candidates.reduce((best, candidate) =>
    costOf(candidate, links) < costOf(best, links) ? candidate : best,
  );
}

function toColumns(boxes: Box[]): Columns {
  const fromTheTop = boxes.toSorted((a, b) => a.position.y - b.position.y);
  const byCenter = Map.groupBy(fromTheTop, ({ position, width }) =>
    Math.round(position.x + width / 2),
  );
  return [...byCenter].sort(([a], [b]) => a - b).map(([, column]) => column);
}

/** The one that lets cards appear the largest. */
function bestColumnCount(boxes: Box[], minimum: number, screen: Size): number {
  const columnWidth = Math.max(...boxes.map(({ width }) => width)) + COLUMN_GAP;
  const cardHeight = heightOf(boxes) / boxes.length;
  const zoomWith = (count: number) =>
    Math.min(
      screen.width / (count * columnWidth),
      screen.height / (Math.ceil(boxes.length / count) * cardHeight),
    );
  let best = minimum;
  for (let count = minimum + 1; count <= boxes.length; count++) {
    if (zoomWith(count) > zoomWith(best)) best = count;
  }
  return best;
}

function improve(start: Columns, links: Link[]): Columns {
  let best = start;
  let bestCost = costOf(best, links);
  let hasImproved = true;
  while (hasImproved) {
    hasImproved = false;
    for (const id of start.flat().map((box) => box.id)) {
      for (const candidate of [...movesOf(id, best), ...swapsOf(id, best)]) {
        const cost = costOf(candidate, links);
        if (cost >= bestCost) continue;
        best = candidate;
        bestCost = cost;
        hasImproved = true;
      }
    }
  }
  return best;
}

/** The card at every other place. */
function movesOf(id: string, columns: Columns): Columns[] {
  const card = columns.flat().filter((box) => box.id === id);
  const others = columns.map((column) => column.filter((box) => box.id !== id));
  return others.flatMap((column, columnIndex) =>
    Array.from({ length: column.length + 1 }, (_, row) =>
      others.with(columnIndex, column.toSpliced(row, 0, ...card)),
    ),
  );
}

/** The card exchanged with every other one. */
function swapsOf(id: string, columns: Columns): Columns[] {
  const cards = columns.flat();
  const card = cards.find((box) => box.id === id);
  if (!card) return [];
  return cards
    .filter((other) => other !== card)
    .map((other) =>
      columns.map((column) =>
        column.map((box) => (box === card ? other : box === other ? card : box)),
      ),
    );
}

function costOf(columns: Columns, links: Link[]): number {
  const placed = placeColumns(columns);
  const byId = new Map(placed.map((box) => [box.id, box]));
  let cost = COST.uneven * unevennessOf(columns);
  for (const { blockerId, blockedId } of links) {
    const from = byId.get(blockerId);
    const to = byId.get(blockedId);
    if (from && to) cost += costOfArrow(from, to, placed);
  }
  return cost;
}

function costOfArrow(from: Box, to: Box, boxes: Box[]): number {
  const start = { x: from.position.x + from.width, y: middleOf(from) };
  const end = { x: to.position.x, y: middleOf(to) };
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  if (end.x <= start.x) return length + COST.backwards;

  const isHiding = ({ position, width, height }: Box) => {
    const progress = (position.x + width / 2 - start.x) / (end.x - start.x);
    const y = start.y + progress * (end.y - start.y);
    return progress > 0 && progress < 1 && y > position.y && y < position.y + height;
  };
  return length + COST.hidden * boxes.filter(isHiding).length;
}

/** In pixels: how far columns are from the average height, the furthest counting the most. */
function unevennessOf(columns: Columns): number {
  const heights = columns.map(heightOf);
  const average = heights.reduce((sum, height) => sum + height, 0) / heights.length;
  return heights.reduce((sum, height) => sum + (height - average) ** 2 / average, 0);
}

function placeColumns(columns: Columns): Box[] {
  let x = 0;
  return columns.flatMap((column) => {
    const left = x;
    const width = Math.max(0, ...column.map((box) => box.width));
    if (column.length > 0) x += width + COLUMN_GAP;
    let y = -heightOf(column) / 2;
    return column.map((box) => {
      const position = { x: left + (width - box.width) / 2, y };
      y += box.height + ROW_GAP;
      return { ...box, position };
    });
  });
}

function middleOf({ position, height }: Box): number {
  return position.y + height / 2;
}

/** With the gap that follows each card. */
function heightOf(column: Box[]): number {
  return column.reduce((sum, { height }) => sum + height + ROW_GAP, 0);
}
