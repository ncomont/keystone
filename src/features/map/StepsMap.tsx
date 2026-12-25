import { type ReactNode, useMemo } from 'react';
import { createStep } from '../../../shared/create.ts';
import type { PlanForecast } from '../../../shared/forecast.ts';
import { addStep, linkSteps, moveSteps, unlinkSteps } from '../../../shared/operations.ts';
import { type PlaceColor, type Plan, stepsOf } from '../../../shared/plan.ts';
import { positionAfter } from '../../../shared/positions.ts';
import { canLinkSteps } from '../../../shared/precedence.ts';
import { usePlanStore } from '../../state/planStore.ts';
import { StepCard } from '../step/StepCard.tsx';
import { DependencyMap, type MapItem } from './DependencyMap.tsx';

interface StepsMapProps {
  plan: Plan;
  forecast: PlanForecast;
  projectId: string;
  color: PlaceColor;
  emptyMessage: ReactNode;
}

export function StepsMap({ plan, forecast, projectId, color, emptyMessage }: StepsMapProps) {
  const { change, leave } = usePlanStore();
  const items = useMemo(
    () =>
      stepsOf(plan, projectId).map(
        (step): MapItem => ({
          id: step.id,
          position: step.position,
          color,
          card: <StepCard plan={plan} step={step} forecast={forecast.steps.get(step.id)} />,
        }),
      ),
    [plan, forecast, projectId, color],
  );

  function handleAddNext(previousId: string) {
    change((current) => {
      const siblings = stepsOf(current, projectId);
      const previous = siblings.find(({ id }) => id === previousId);
      if (!previous) return current;
      const next = createStep(projectId, positionAfter(siblings, previous));
      return linkSteps(addStep(current, next), previousId, next.id);
    });
  }

  return (
    <DependencyMap
      items={items}
      links={plan.stepLinks}
      canLink={(blocker, blocked) => canLinkSteps(plan, blocker, blocked)}
      addNextLabel="Add the next step"
      emptyMessage={emptyMessage}
      zoomInAtStart
      onAddNext={handleAddNext}
      onTurnTo={(itemId) => leave(items.map(({ id }) => id).filter((id) => id !== itemId))}
      onMove={(positions) => change((current) => moveSteps(current, positions))}
      onLink={(blocker, blocked) => change((current) => linkSteps(current, blocker, blocked))}
      onUnlink={(blocker, blocked) =>
        change((current) => unlinkSteps(current, blocker, blocked), 'Link removed')
      }
    />
  );
}
