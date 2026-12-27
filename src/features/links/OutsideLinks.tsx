import { Hourglass, KeyRound, X } from 'lucide-react';
import {
  type ItemRef,
  type LinkedItems,
  projectRef,
  stepRef,
  unlocks,
  waitsFor,
} from '../../../shared/links.ts';
import { unlinkItems } from '../../../shared/operations.ts';
import type { Plan } from '../../../shared/plan.ts';
import { IconButton } from '../../components/Button.tsx';
import { displayName } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';
import styles from './OutsideLinks.module.css';

/**
 * Links that no map draws in full: those between a project and a step, and between steps of different
 * projects.
 */
export function OutsideLinks({ plan, item }: { plan: Plan; item: ItemRef }) {
  const change = usePlanStore((store) => store.change);
  const unlink = (blocker: ItemRef, blocked: ItemRef) =>
    change((current) => unlinkItems(current, blocker, blocked), 'Link removed');
  const blockers = outsideItems(plan, item, waitsFor(plan, item));
  const blocked = outsideItems(plan, item, unlocks(plan, item));
  if (blockers.length + blocked.length === 0) return null;

  return (
    <ul className={styles.links}>
      {blockers.map(({ ref, title }) => (
        <li key={`after ${ref.type} ${ref.id}`} className={styles.link}>
          <Hourglass size={14} />
          <span>Waits for {title}</span>
          <RemoveButton onClick={() => unlink(ref, item)} />
        </li>
      ))}
      {blocked.map(({ ref, title }) => (
        <li key={`before ${ref.type} ${ref.id}`} className={styles.link}>
          <KeyRound size={14} />
          <span>Unlocks {title}</span>
          <RemoveButton onClick={() => unlink(item, ref)} />
        </li>
      ))}
    </ul>
  );
}

function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <IconButton label="Remove link" className="nodrag" onClick={onClick}>
      <X size={14} />
    </IconButton>
  );
}

/** Leaves out what a map draws: links between two projects, or between steps of the same one. */
function outsideItems(plan: Plan, item: ItemRef, { projects, steps }: LinkedItems) {
  const ownProjectId = plan.steps.find(
    ({ id }) => item.type === 'step' && id === item.id,
  )?.projectId;
  const shownProjects = item.type === 'project' ? [] : projects;
  return [
    ...shownProjects.map((project) => ({
      ref: projectRef(project.id),
      title: displayName(project),
    })),
    ...steps
      .filter(({ projectId }) => projectId !== ownProjectId)
      .map((step) => {
        const project = plan.projects.find(({ id }) => id === step.projectId);
        return {
          ref: stepRef(step.id),
          title: project ? `${displayName(step)} in ${displayName(project)}` : displayName(step),
        };
      }),
  ];
}
