import { type Plan, planSchema, SCHEMA_VERSION } from './plan.ts';

/** Turns a plan of one version of the format into the next version. */
// biome-ignore lint/suspicious/noExplicitAny: older formats have no type any more.
type Upgrade = (plan: any) => unknown;

/**
 * One entry per older version still supported: `2` turns a version 2 plan into version 3.
 * Never change an entry once the owner has used it; add the next one.
 */
const UPGRADES: Record<number, Upgrade> = {
  2: (plan) => ({ ...plan, projectToStepLinks: [], stepToProjectLinks: [] }),
};

/** Throws rather than guess when the plan is too old, too recent or damaged. */
export function upgradePlan(
  plan: unknown,
  version: number,
  upgrades = UPGRADES,
  targetVersion = SCHEMA_VERSION,
): Plan {
  if (version > targetVersion) {
    throw new Error(`The plan has format ${version}, newer than this app (${targetVersion})`);
  }
  let upgraded = plan;
  for (let from = version; from < targetVersion; from++) {
    const upgrade = upgrades[from];
    if (!upgrade) throw new Error(`No upgrade exists from format ${from} of the plan`);
    upgraded = upgrade(upgraded);
  }
  return planSchema.parse(upgraded);
}
