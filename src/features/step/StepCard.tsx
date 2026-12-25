import type { Forecast } from '../../../shared/forecast.ts';
import type { Plan, Step } from '../../../shared/plan.ts';
import { OutsideLinks } from './OutsideLinks.tsx';
import styles from './StepCard.module.css';
import { StepDetails } from './StepDetails.tsx';
import { StepMenu } from './StepMenu.tsx';
import { StepStatusMenu } from './StepStatusMenu.tsx';

interface StepCardProps {
  plan: Plan;
  step: Step;
  forecast: Forecast | undefined;
}

export function StepCard({ plan, step, forecast }: StepCardProps) {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <StepStatusMenu plan={plan} step={step} />
        <StepMenu plan={plan} step={step} canPickBlocker />
      </div>
      <StepDetails step={step} forecast={forecast}>
        <OutsideLinks plan={plan} step={step} />
      </StepDetails>
    </div>
  );
}
