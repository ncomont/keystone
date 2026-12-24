import { Ellipsis, MapPinPlus, Trash2 } from 'lucide-react';
import { convertToPlace } from '../../../shared/convertToPlace.ts';
import { removeProject } from '../../../shared/operations.ts';
import type { Project } from '../../../shared/plan.ts';
import buttonStyles from '../../components/Button.module.css';
import { MenuItem } from '../../components/MenuItem.tsx';
import { Popover } from '../../components/Popover.tsx';
import { navigate } from '../../lib/route.ts';
import { displayName } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';

export function ProjectMenu({ project }: { project: Project }) {
  const change = usePlanStore((store) => store.change);
  const name = displayName(project);

  function handleConvert() {
    change((current) => convertToPlace(current, project.id), `“${name}” is now a place`);
    navigate({ view: 'map', placeId: project.id, projectId: null });
  }

  function handleRemove() {
    change((current) => removeProject(current, project.id), `Deleted “${name}”`);
    navigate({ projectId: null });
  }

  return (
    <Popover
      triggerClassName={buttonStyles.icon}
      trigger={<Ellipsis size={18} />}
      label="More actions"
      align="end"
    >
      {() => (
        <>
          <MenuItem icon={<MapPinPlus size={16} />} onClick={handleConvert}>
            Turn into a place
          </MenuItem>
          <MenuItem icon={<Trash2 size={16} />} isDestructive onClick={handleRemove}>
            Delete project
          </MenuItem>
        </>
      )}
    </Popover>
  );
}
