import { Ellipsis, Hourglass, MapPinPlus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { convertToPlace } from '../../../shared/convertToPlace.ts';
import { projectRef } from '../../../shared/links.ts';
import { removeProject } from '../../../shared/operations.ts';
import type { Plan, Project } from '../../../shared/plan.ts';
import buttonStyles from '../../components/Button.module.css';
import { MenuItem } from '../../components/MenuItem.tsx';
import { Popover } from '../../components/Popover.tsx';
import { navigate } from '../../lib/route.ts';
import { displayName } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';
import { ChoiceList } from '../links/ChoiceList.tsx';
import { useOutsideBlockers } from '../links/useLinkField.ts';

interface ProjectMenuProps {
  plan: Plan;
  project: Project;
  /** Whether it offers to wait for another project, or for one of its steps. */
  offersToWait?: boolean;
}

export function ProjectMenu({ plan, project, offersToWait = false }: ProjectMenuProps) {
  return (
    <Popover
      triggerClassName={buttonStyles.icon}
      trigger={<Ellipsis size={18} />}
      label="More actions"
      align="end"
    >
      {(close) => <ProjectMenuContent {...{ plan, project, offersToWait, close }} />}
    </Popover>
  );
}

function ProjectMenuContent(props: ProjectMenuProps & { close: () => void }) {
  const { plan, project, offersToWait, close } = props;
  const change = usePlanStore((store) => store.change);
  const [isPicking, setIsPicking] = useState(false);
  const name = displayName(project);
  const blockers = useOutsideBlockers(plan, projectRef(project.id));

  function handleConvert() {
    change((current) => convertToPlace(current, project.id), `“${name}” is now a place`);
    navigate({ view: 'map', placeId: project.id, projectId: null });
  }

  function handleRemove() {
    change((current) => removeProject(current, project.id), `Deleted “${name}”`);
    navigate({ projectId: null });
  }

  if (isPicking) return <ChoiceList groups={blockers} close={close} />;
  return (
    <>
      {offersToWait && blockers.length > 0 && (
        <MenuItem icon={<Hourglass size={16} />} onClick={() => setIsPicking(true)}>
          Wait for another project…
        </MenuItem>
      )}
      <MenuItem icon={<MapPinPlus size={16} />} onClick={handleConvert}>
        Turn into a place
      </MenuItem>
      <MenuItem icon={<Trash2 size={16} />} isDestructive onClick={handleRemove}>
        Delete project
      </MenuItem>
    </>
  );
}
