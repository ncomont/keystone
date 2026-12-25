import { budgetOf } from '../../../shared/budget.ts';
import type { Forecast } from '../../../shared/forecast.ts';
import type { Plan, Step } from '../../../shared/plan.ts';
import { DelayNote } from '../../components/DelayNote.tsx';
import { formatEuros } from '../../lib/money.ts';
import { navigate } from '../../lib/route.ts';
import { displayName, formatDate } from '../../lib/text.ts';
import tileStyles from '../flow/Tile.module.css';
import { StepStatusMenu } from './StepStatusMenu.tsx';

interface StepTileProps {
  plan: Plan;
  step: Step;
  forecast: Forecast | undefined;
}

/** A step on phones, where its fields are only shown once opened. */
export function StepTile({ plan, step, forecast }: StepTileProps) {
  const { forecastCents, unpricedSteps } = budgetOf([step]);
  return (
    <div className={tileStyles.tile}>
      <div className={tileStyles.facts}>
        <StepStatusMenu plan={plan} step={step} />
        {step.dueDate && <span>{formatDate(step.dueDate)}</span>}
      </div>
      <button
        type="button"
        className={tileStyles.open}
        onClick={() => navigate({ stepId: step.id })}
      >
        {displayName(step)}
      </button>
      <DelayNote forecast={forecast} />
      <div className={tileStyles.facts}>
        {unpricedSteps > 0 ? 'No price yet' : <strong>{formatEuros(forecastCents)}</strong>}
      </div>
    </div>
  );
}
