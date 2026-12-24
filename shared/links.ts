import type { Link } from './plan.ts';

/** Links between items of any kind: projects or steps. */

interface Item {
  id: string;
}

/** Items that must be finished before the given one. */
export function blockersOf<T extends Item>(items: T[], links: Link[], id: string): T[] {
  const ids = new Set(links.filter((l) => l.blockedId === id).map((l) => l.blockerId));
  return items.filter((item) => ids.has(item.id));
}

/** Items that wait for the given one. */
export function blockedBy<T extends Item>(items: T[], links: Link[], id: string): T[] {
  const ids = new Set(links.filter((l) => l.blockerId === id).map((l) => l.blockedId));
  return items.filter((item) => ids.has(item.id));
}

/** Refuses self-links, duplicates and anything that would create a cycle. */
export function canLink(links: Link[], blockerId: string, blockedId: string): boolean {
  const alreadyLinked = links.some((l) => l.blockerId === blockerId && l.blockedId === blockedId);
  return !alreadyLinked && !dependsOn(links, blockerId, blockedId);
}

export function withoutLink(links: Link[], blockerId: string, blockedId: string): Link[] {
  return links.filter((l) => l.blockerId !== blockerId || l.blockedId !== blockedId);
}

export function withoutItems(links: Link[], ids: string[]): Link[] {
  return links.filter((l) => !ids.includes(l.blockerId) && !ids.includes(l.blockedId));
}

/** Whether `id` is `targetId`, or waits for it directly or through other items. */
function dependsOn(links: Link[], id: string, targetId: string): boolean {
  const visited = new Set<string>();
  const toVisit = [id];
  for (let current = toVisit.pop(); current !== undefined; current = toVisit.pop()) {
    if (current === targetId) return true;
    if (visited.has(current)) continue;
    visited.add(current);
    for (const l of links) if (l.blockedId === current) toVisit.push(l.blockerId);
  }
  return false;
}
