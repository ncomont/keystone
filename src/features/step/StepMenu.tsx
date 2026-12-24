import { Ellipsis, Hourglass, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { linkSteps, removeStep } from '../../../shared/operations.ts';
import { type Plan, type Step, stepsOf } from '../../../shared/plan.ts';
import { canLinkSteps } from '../../../shared/precedence.ts';
import buttonStyles from '../../components/Button.module.css';
import { MenuHeading, MenuItem } from '../../components/MenuItem.tsx';
import { Popover } from '../../components/Popover.tsx';
import { displayName } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';

interface StepMenuProps {
  plan: Plan;
  step: Step;
}

export function StepMenu({ plan, step }: StepMenuProps) {
  return (
    <Popover
      triggerClassName={buttonStyles.icon}
      trigger={<Ellipsis size={18} />}
      label="More actions"
      align="end"
    >
      {(close) => <StepMenuContent plan={plan} step={step} close={close} />}
    </Popover>
  );
}

function StepMenuContent({ plan, step, close }: StepMenuProps & { close: () => void }) {
  const change = usePlanStore((store) => store.change);
  const [isPicking, setIsPicking] = useState(false);
  const candidates = possibleBlockers(plan, step);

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
        onClick={() =>
          change((current) => removeStep(current, step.id), `Deleted “${displayName(step)}”`)
        }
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
