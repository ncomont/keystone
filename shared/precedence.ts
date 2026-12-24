import { canLink } from './links.ts';
import type { Link, Plan } from './plan.ts';

/**
 * Projects and steps wait for each other on two levels, and a deadlock can span both: a step of
 * A waiting for a step of B, while B as a whole waits for A. To detect it, everything is laid
 * out in a single graph, where a project is a start and an end around its steps.
 */

const start = (projectId: string) => `start:${projectId}`;
const end = (projectId: string) => `end:${projectId}`;
const step = (stepId: string) => `step:${stepId}`;

export function canLinkProjects(plan: Plan, blockerId: string, blockedId: string): boolean {
  return canLink(precedences(plan), end(blockerId), start(blockedId));
}

export function canLinkSteps(plan: Plan, blockerId: string, blockedId: string): boolean {
  return canLink(precedences(plan), step(blockerId), step(blockedId));
}

function precedences(plan: Plan): Link[] {
  return [
    ...plan.projects.map(({ id }) => ({ blockerId: start(id), blockedId: end(id) })),
    ...plan.steps.flatMap(({ id, projectId }) => [
      { blockerId: start(projectId), blockedId: step(id) },
      { blockerId: step(id), blockedId: end(projectId) },
    ]),
    ...plan.projectLinks.map((l) => ({
      blockerId: end(l.blockerId),
      blockedId: start(l.blockedId),
    })),
    ...plan.stepLinks.map((l) => ({ blockerId: step(l.blockerId), blockedId: step(l.blockedId) })),
  ];
}
