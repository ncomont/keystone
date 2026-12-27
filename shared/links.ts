import type { Link, Plan, Project, Step } from './plan.ts';

/** Links between items of any kind: projects or steps. */

export interface ItemRef {
  type: 'project' | 'step';
  id: string;
}

export const projectRef = (id: string): ItemRef => ({ type: 'project', id });
export const stepRef = (id: string): ItemRef => ({ type: 'step', id });

/** Where links are kept: `LINK_LISTS[type of the blocker][type of the blocked]`. */
export const LINK_LISTS = {
  project: { project: 'projectLinks', step: 'projectToStepLinks' },
  step: { project: 'stepToProjectLinks', step: 'stepLinks' },
} as const;

type LinkList = (typeof LINK_LISTS)[ItemRef['type']][ItemRef['type']];

export interface LinkedItems {
  projects: Project[];
  steps: Step[];
}

/** What the item is itself linked to, before it. What its project waits for is left out. */
export function waitsFor(plan: Plan, { type, id }: ItemRef): LinkedItems {
  return {
    projects: blockersOf(plan.projects, plan[LINK_LISTS.project[type]], id),
    steps: blockersOf(plan.steps, plan[LINK_LISTS.step[type]], id),
  };
}

/** What the item is itself linked to, after it. */
export function unlocks(plan: Plan, { type, id }: ItemRef): LinkedItems {
  return {
    projects: blockedBy(plan.projects, plan[LINK_LISTS[type].project], id),
    steps: blockedBy(plan.steps, plan[LINK_LISTS[type].step], id),
  };
}

/** All the links of a plan, without those of the given items. */
export function withoutLinksOf(plan: Plan, items: ItemRef[]): Pick<Plan, LinkList> {
  const isGone = (type: ItemRef['type'], id: string) =>
    items.some((item) => item.type === type && item.id === id);
  const remaining = (blocker: ItemRef['type'], blocked: ItemRef['type']) =>
    plan[LINK_LISTS[blocker][blocked]].filter(
      ({ blockerId, blockedId }) => !isGone(blocker, blockerId) && !isGone(blocked, blockedId),
    );
  return {
    projectLinks: remaining('project', 'project'),
    stepLinks: remaining('step', 'step'),
    projectToStepLinks: remaining('project', 'step'),
    stepToProjectLinks: remaining('step', 'project'),
  };
}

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
