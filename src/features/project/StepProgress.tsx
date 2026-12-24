import type { Step } from '../../../shared/plan.ts';
import { isStepDone } from '../../../shared/status.ts';
import { countOf } from '../../lib/text.ts';
import styles from './StepProgress.module.css';

const ORDER = { done: 0, in_progress: 1, todo: 2 };

/** One segment per step, filled from the left as they get done. */
export function StepProgress({ steps }: { steps: Step[] }) {
  const sorted = [...steps].sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  return (
    <span className={styles.progress}>
      <span>
        {steps.filter(isStepDone).length} of {countOf(steps.length, 'step')}
      </span>
      <span className={styles.bar}>
        {sorted.map(({ id, status }) => (
          <span key={id} className={styles.segment} data-status={status} />
        ))}
      </span>
    </span>
  );
}
