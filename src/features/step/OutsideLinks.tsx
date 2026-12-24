import { Hourglass, KeyRound, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { unlinkSteps } from '../../../shared/operations.ts';
import type { Plan, Step } from '../../../shared/plan.ts';
import { outsideBlocked, outsideBlockers } from '../../../shared/status.ts';
import { IconButton } from '../../components/Button.tsx';
import { displayName } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';
import styles from './OutsideLinks.module.css';

/** Links with steps of other projects, which the map of a single project cannot draw. */
export function OutsideLinks({ plan, step }: { plan: Plan; step: Step }) {
  const blockers = outsideBlockers(plan, step);
  const blocked = outsideBlocked(plan, step);
  if (blockers.length + blocked.length === 0) return null;

  return (
    <ul className={styles.links}>
      {blockers.map((blocker) => (
        <OutsideLink key={blocker.id} blockerId={blocker.id} blockedId={step.id}>
          <Hourglass size={14} />
          <span>Waits for {locate(plan, blocker)}</span>
        </OutsideLink>
      ))}
      {blocked.map((other) => (
        <OutsideLink key={other.id} blockerId={step.id} blockedId={other.id}>
          <KeyRound size={14} />
          <span>Unlocks {locate(plan, other)}</span>
        </OutsideLink>
      ))}
    </ul>
  );
}

interface OutsideLinkProps {
  blockerId: string;
  blockedId: string;
  children: ReactNode;
}

function OutsideLink({ blockerId, blockedId, children }: OutsideLinkProps) {
  const change = usePlanStore((store) => store.change);
  return (
    <li className={styles.link}>
      {children}
      <IconButton
        label="Remove link"
        className="nodrag"
        onClick={() =>
          change((current) => unlinkSteps(current, blockerId, blockedId), 'Link removed')
        }
      >
        <X size={14} />
      </IconButton>
    </li>
  );
}

function locate(plan: Plan, step: Step): string {
  const project = plan.projects.find(({ id }) => id === step.projectId);
  return project ? `${displayName(step)} in ${displayName(project)}` : displayName(step);
}
