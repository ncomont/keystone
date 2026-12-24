import { ChevronDown } from 'lucide-react';
import { setStepStatus } from '../../../shared/operations.ts';
import { type Plan, STEP_STATUSES, type Step } from '../../../shared/plan.ts';
import {
  canSetStatus,
  pendingProjectBlockers,
  pendingStepBlockers,
  stepStatus,
} from '../../../shared/status.ts';
import { MenuHeading, MenuItem } from '../../components/MenuItem.tsx';
import { Popover } from '../../components/Popover.tsx';
import { StatusBadge, StatusIcon } from '../../components/StatusBadge.tsx';
import { displayName, STEP_STATUS_LABELS } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';
import styles from './StepStatusMenu.module.css';

/** Shows where the step stands, and changes it as far as what blocks it allows. */
export function StepStatusMenu({ plan, step }: { plan: Plan; step: Step }) {
  const change = usePlanStore((store) => store.change);

  const blockers = [
    ...pendingStepBlockers(plan, step.id),
    ...pendingProjectBlockers(plan, step.projectId),
  ];

  return (
    <Popover
      triggerClassName={styles.trigger}
      trigger={
        <StatusBadge status={stepStatus(plan, step)}>
          <ChevronDown size={14} strokeWidth={2.5} />
        </StatusBadge>
      }
    >
      {(close) => (
        <>
          {blockers.length > 0 && (
            <MenuHeading>Waiting for {blockers.map(displayName).join(', ')}</MenuHeading>
          )}
          {STEP_STATUSES.map((status) => (
            <MenuItem
              key={status}
              icon={<StatusIcon status={status === 'todo' ? 'ready' : status} />}
              isSelected={status === step.status}
              isDisabled={!canSetStatus(plan, step, status)}
              onClick={() => {
                change((current) => setStepStatus(current, step.id, status));
                close();
              }}
            >
              {STEP_STATUS_LABELS[status]}
            </MenuItem>
          ))}
        </>
      )}
    </Popover>
  );
}
