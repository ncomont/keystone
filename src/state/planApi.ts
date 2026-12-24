import { type Plan, type StoredPlan, storedPlanSchema, toStoredPlan } from '../../shared/plan.ts';

export class ConflictError extends Error {}
export class SignedOutError extends Error {}

/** Makes Cloudflare Access answer 401 when the session has expired, instead of its login page. */
const HEADERS = { 'X-Requested-With': 'XMLHttpRequest' };

export async function fetchPlan(): Promise<StoredPlan> {
  return parse(await fetch('/api/plan', { headers: HEADERS }));
}

export async function savePlan(plan: Plan, revision: number): Promise<StoredPlan> {
  const response = await fetch('/api/plan', {
    method: 'PUT',
    headers: { ...HEADERS, 'Content-Type': 'application/json' },
    body: JSON.stringify(toStoredPlan(plan, revision)),
  });
  if (response.status === 409) throw new ConflictError();
  return parse(response);
}

async function parse(response: Response): Promise<StoredPlan> {
  if (response.status === 401) throw new SignedOutError();
  if (!response.ok) throw new Error(`Unexpected response: ${response.status}`);
  return storedPlanSchema.parse(await response.json());
}
