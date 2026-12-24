import type { Step } from './plan.ts';

export interface Budget {
  /** Best current guess of the final cost. */
  forecastCents: number;
  paidCents: number;
  /** Steps with neither an estimate nor a payment. */
  unpricedSteps: number;
}

export function budgetOf(steps: Step[]): Budget {
  return {
    forecastCents: steps.reduce((total, step) => total + forecastCost(step), 0),
    paidCents: steps.reduce((total, step) => total + (step.paidCents ?? 0), 0),
    unpricedSteps: steps.filter((s) => s.estimateCents === null && s.paidCents === null).length,
  };
}

/**
 * A finished step costs what was paid. Until then the estimate holds,
 * unless payments have already exceeded it.
 */
function forecastCost({ status, estimateCents, paidCents }: Step): number {
  if (status === 'done') return paidCents ?? estimateCents ?? 0;
  return Math.max(estimateCents ?? 0, paidCents ?? 0);
}
