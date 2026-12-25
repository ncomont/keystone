import { type ReactNode, useMemo } from 'react';
import { createStep } from '../../../shared/create.ts';
import type { PlanForecast } from '../../../shared/forecast.ts';
import { addStep, linkSteps } from '../../../shared/operations.ts';
import { type PlaceColor, type Plan, type Step, stepsOf } from '../../../shared/plan.ts';
import { positionAfter } from '../../../shared/positions.ts';
import { navigate } from '../../lib/route.ts';
import { usePlanStore } from '../../state/planStore.ts';
import { StepTile } from '../step/StepTile.tsx';
import { Flow } from './Flow.tsx';

interface StepsFlowProps {
  plan: Plan;
  forecast: PlanForecast;
  projectId: string;
  color: PlaceColor;
  emptyMessage: ReactNode;
}

export function StepsFlow({ plan, forecast, projectId, color, emptyMessage }: StepsFlowProps) {
  const addNextStep = useAddNextStep(plan);
  const items = useMemo(
    () =>
      stepsOf(plan, projectId).map((step) => ({
        id: step.id,
        position: step.position,
        color,
        tile: <StepTile plan={plan} step={step} forecast={forecast.steps.get(step.id)} />,
      })),
    [plan, forecast, projectId, color],
  );

  return (
    <Flow
      items={items}
      links={plan.stepLinks}
      addNextLabel="Add the next step"
      emptyMessage={emptyMessage}
      onAddNext={(previousId) => {
        const previous = plan.steps.find(({ id }) => id === previousId);
        if (previous) addNextStep(previous);
      }}
    />
  );
}

/** Adds a step that waits for the given one, and opens it. */
export function useAddNextStep(plan: Plan): (previous: Step) => void {
  const change = usePlanStore((store) => store.change);
  return (previous) => {
    const siblings = stepsOf(plan, previous.projectId);
    const next = createStep(previous.projectId, positionAfter(siblings, previous));
    change((current) => linkSteps(addStep(current, next), previous.id, next.id));
    navigate({ stepId: next.id });
  };
}
