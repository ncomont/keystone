import type { Link, Position } from '../../../shared/plan.ts';

/** A line running down the side of the list, towards a single item. */
export interface Rail {
  lane: number;
  isPartial: boolean;
}

export interface FlowRow {
  id: string;
  lane: number;
  /** Rails that end at this item. */
  arriving: Rail[];
  /** Rails that go past this item. */
  passing: Rail[];
  /** Rails that this item starts or joins. */
  leaving: Rail[];
  /** Whether it has nothing to do with the item above, and deserves some space before it. */
  isApart: boolean;
}

interface Item {
  id: string;
  position: Position;
}

interface Edge extends Link {
  isPartial: boolean;
}

/** What occupies a lane: everything on it goes to the same item. */
type Occupant = { targetId: string; isPartial: boolean } | null;

/**
 * Lays out items from top to bottom in the order they can be carried out, with their links as rails
 * on the side, like the lines of a metro map. Links with items that are not given are ignored.
 */
export function layOutFlow(items: Item[], links: Link[], partialLinks: Link[] = []): FlowRow[] {
  const ids = new Set(items.map(({ id }) => id));
  const edges = [
    ...links.map((link): Edge => ({ ...link, isPartial: false })),
    ...partialLinks.map((link): Edge => ({ ...link, isPartial: true })),
  ].filter(({ blockerId, blockedId }) => ids.has(blockerId) && ids.has(blockedId));

  const groups = groupLinked([...items].sort(byPosition), edges).map((g) => orderByWork(g, edges));
  const order = new Map(groups.flat().map(({ id }, index) => [id, index]));
  const lanes: Occupant[] = [];

  return groups.flatMap((group, groupIndex) =>
    group.map(({ id }, index) => {
      const isAlone = group.length === 1 && groups[groupIndex - 1]?.length === 1;
      const isApart = index === 0 && groupIndex > 0 && !isAlone;
      return { id, isApart, ...takeLanes(lanes, id, edges, order) };
    }),
  );
}

/** Ends the rails that lead to an item, and starts those that leave it. */
function takeLanes(lanes: Occupant[], id: string, edges: Edge[], order: Map<string, number>) {
  const occupied = railsOf(lanes);
  const arriving = occupied.filter(({ lane }) => lanes[lane]?.targetId === id);
  const passing = occupied.filter((rail) => !arriving.includes(rail));
  for (const rail of arriving) lanes[rail.lane] = null;
  const lane = arriving[0]?.lane ?? firstFreeLane(lanes);

  const rankOf = ({ blockedId }: Edge) => order.get(blockedId) ?? 0;
  const leaving = edges
    .filter(({ blockerId }) => blockerId === id)
    // The nearest goes straight down.
    .sort((a, b) => rankOf(a) - rankOf(b))
    .map(({ blockedId: targetId, isPartial }): Rail => {
      const shared = lanes.findIndex(
        (other) => other?.targetId === targetId && other.isPartial === isPartial,
      );
      if (shared >= 0) return { lane: shared, isPartial };
      const free = lanes[lane] ? firstFreeLane(lanes) : lane;
      lanes[free] = { targetId, isPartial };
      return { lane: free, isPartial };
    });
  return { lane, arriving, passing, leaving };
}

function railsOf(lanes: Occupant[]): Rail[] {
  return lanes.flatMap((occupant, lane) =>
    occupant ? [{ lane, isPartial: occupant.isPartial }] : [],
  );
}

function firstFreeLane(lanes: Occupant[]): number {
  const free = lanes.findIndex((occupant) => !occupant);
  return free >= 0 ? free : lanes.length;
}

/** Items linked together, directly or not. */
function groupLinked(items: Item[], edges: Edge[]): Item[][] {
  const grouped = new Set<string>();
  const groups: Item[][] = [];
  for (const item of items) {
    if (grouped.has(item.id)) continue;
    const reached = new Set([item.id]);
    // A set can grow while it is being gone through.
    for (const id of reached) {
      for (const { blockerId, blockedId } of edges) {
        if (blockerId === id) reached.add(blockedId);
        if (blockedId === id) reached.add(blockerId);
      }
    }
    for (const id of reached) grouped.add(id);
    groups.push(items.filter(({ id }) => reached.has(id)));
  }
  return groups;
}

/** Blockers always come first; otherwise each item is followed by what it unlocks. */
function orderByWork(items: Item[], edges: Edge[]): Item[] {
  const ordered = new Set<Item>();
  const isReady = ({ id }: Item) =>
    edges.every((e) => e.blockedId !== id || [...ordered].some((o) => o.id === e.blockerId));
  const toVisit = items.filter(isReady).reverse();
  for (let item = toVisit.pop(); item !== undefined; item = toVisit.pop()) {
    ordered.add(item);
    const unlocked = items.filter(
      (other) =>
        !ordered.has(other) &&
        !toVisit.includes(other) &&
        edges.some((e) => e.blockerId === item.id && e.blockedId === other.id) &&
        isReady(other),
    );
    toVisit.push(...unlocked.reverse());
  }
  // Partial links of several projects may go round in circles: nothing may be missing for all that.
  return [...ordered, ...items.filter((item) => !ordered.has(item))];
}

function byPosition(a: Item, b: Item): number {
  return a.position.y - b.position.y || a.position.x - b.position.x;
}
