import { Ellipsis, Hourglass, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { stepRef } from '../../../shared/links.ts';
import { removeStep } from '../../../shared/operations.ts';
import type { Plan, Step } from '../../../shared/plan.ts';
import buttonStyles from '../../components/Button.module.css';
import { MenuItem } from '../../components/MenuItem.tsx';
import { Popover } from '../../components/Popover.tsx';
import { navigate } from '../../lib/route.ts';
import { displayName } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';
import { ChoiceList } from '../links/ChoiceList.tsx';
import { useOutsideBlockers } from '../links/useLinkField.ts';

interface StepMenuProps {
  plan: Plan;
  step: Step;
  /** Whether it offers to wait for another project, or for one of its steps. */
  offersToWait?: boolean;
}

export function StepMenu({ plan, step, offersToWait = false }: StepMenuProps) {
  return (
    <Popover
      triggerClassName={buttonStyles.icon}
      trigger={<Ellipsis size={18} />}
      label="More actions"
      align="end"
    >
      {(close) => <StepMenuContent {...{ plan, step, offersToWait, close }} />}
    </Popover>
  );
}

function StepMenuContent(props: StepMenuProps & { close: () => void }) {
  const { plan, step, offersToWait, close } = props;
  const change = usePlanStore((store) => store.change);
  const [isPicking, setIsPicking] = useState(false);
  const blockers = useOutsideBlockers(plan, stepRef(step.id));

  if (isPicking) return <ChoiceList groups={blockers} close={close} />;
  return (
    <>
      {offersToWait && blockers.length > 0 && (
        <MenuItem icon={<Hourglass size={16} />} onClick={() => setIsPicking(true)}>
          Wait for another project…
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
