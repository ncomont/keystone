import type { Budget } from '../../../shared/budget.ts';
import { formatEuros } from '../../lib/money.ts';
import { countOf } from '../../lib/text.ts';
import styles from './BudgetSummary.module.css';

export function BudgetSummary({ budget }: { budget: Budget }) {
  return (
    <p className={styles.budget}>
      <span>
        <strong>{formatEuros(budget.forecastCents)}</strong> planned
      </span>
      <span className={styles.detail}>
        {formatEuros(budget.paidCents)} paid
        {budget.unpricedSteps > 0 && `, ${countOf(budget.unpricedSteps, 'step')} without a price`}
      </span>
    </p>
  );
}
