import { Ellipsis, Hourglass, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { linkSteps, removeStep } from '../../../shared/operations.ts';
import { type Plan, type Step, stepsOf } from '../../../shared/plan.ts';
import { canLinkSteps } from '../../../shared/precedence.ts';
import buttonStyles from '../../components/Button.module.css';
import { MenuHeading, MenuItem } from '../../components/MenuItem.tsx';
import { Popover } from '../../components/Popover.tsx';
import { navigate } from '../../lib/route.ts';
import { displayName } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';

interface StepMenuProps {
  plan: Plan;
  step: Step;
  /** Whether it offers to wait for a step of another project. */
  canPickBlocker?: boolean;
}

export function StepMenu({ plan, step, canPickBlocker = false }: StepMenuProps) {
  return (
    <Popover
      triggerClassName={buttonStyles.icon}
      trigger={<Ellipsis size={18} />}
      label="More actions"
      align="end"
    >
      {(close) => <StepMenuContent {...{ plan, step, canPickBlocker, close }} />}
    </Popover>
  );
}

function StepMenuContent(props: StepMenuProps & { close: () => void }) {
  const { plan, step, canPickBlocker, close } = props;
  const change = usePlanStore((store) => store.change);
  const [isPicking, setIsPicking] = useState(false);
  const candidates = canPickBlocker ? possibleBlockers(plan, step) : [];

  if (isPicking) {
    return candidates.map(({ project, steps }) => (
      <section key={project.id}>
        <MenuHeading>{displayName(project)}</MenuHeading>
        {steps.map((blocker) => (
          <MenuItem
            key={blocker.id}
            onClick={() => {
              change((current) => linkSteps(current, blocker.id, step.id));
              close();
            }}
          >
            {displayName(blocker)}
          </MenuItem>
        ))}
      </section>
    ));
  }
  return (
    <>
      {candidates.length > 0 && (
        <MenuItem icon={<Hourglass size={16} />} onClick={() => setIsPicking(true)}>
          Wait for another project’s step…
        </MenuItem>
      )}
      <MenuItem
        icon={<Trash2 size={16} />}
        isDestructive
        onClick={() => {
          close();
          change((current) => removeStep(current, step.id), `Deleted “${displayName(step)}”`);
          navigate({ stepId: null });
        }}
      >
        Delete step
      </MenuItem>
    </>
  );
}

/** Steps of other projects, without those that would create a deadlock. */
function possibleBlockers(plan: Plan, step: Step) {
  return plan.projects
    .filter((project) => project.id !== step.projectId)
    .map((project) => ({
      project,
      steps: stepsOf(plan, project.id).filter((other) => canLinkSteps(plan, other.id, step.id)),
    }))
    .filter(({ steps }) => steps.length > 0);
}
