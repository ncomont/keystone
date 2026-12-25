import { Plus } from 'lucide-react';
import { createProject } from '../../../shared/create.ts';
import { addProject } from '../../../shared/operations.ts';
import type { Place, Plan } from '../../../shared/plan.ts';
import { positionBelow } from '../../../shared/positions.ts';
import buttonStyles from '../../components/Button.module.css';
import { Button } from '../../components/Button.tsx';
import { MenuHeading, MenuItem } from '../../components/MenuItem.tsx';
import { Popover } from '../../components/Popover.tsx';
import { useIsPhone } from '../../lib/layout.ts';
import { navigate } from '../../lib/route.ts';
import { displayName } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';
import styles from './NewProjectButton.module.css';

interface NewProjectButtonProps {
  plan: Plan;
  /** Where to create it; asked when absent. */
  place: Place | undefined;
  /** Only a "+", at the bottom of phones. */
  isRound?: boolean;
}

export function NewProjectButton({ plan, place, isRound = false }: NewProjectButtonProps) {
  const isPhone = useIsPhone();
  const change = usePlanStore((store) => store.change);

  function handleCreate(placeId: string) {
    const project = createProject(placeId, positionBelow(plan.projects));
    change((current) => addProject(current, project));
    // Phones have no fields on the map: the project is filled in once open.
    navigate({ view: 'map', projectId: isPhone ? project.id : null });
  }

  const label = isRound ? 'New project' : undefined;
  const content = isRound ? (
    <Plus size={24} strokeWidth={2.2} />
  ) : (
    <>
      <Plus size={17} strokeWidth={2.4} />
      New project
    </>
  );
  if (place) {
    return (
      <Button
        variant="primary"
        className={isRound ? styles.round : ''}
        aria-label={label}
        onClick={() => handleCreate(place.id)}
      >
        {content}
      </Button>
    );
  }
  return (
    <Popover
      triggerClassName={`${buttonStyles.button} ${buttonStyles.primary} ${isRound ? styles.round : ''}`}
      trigger={content}
      label={label}
      align="end"
    >
      {(close) => (
        <>
          <MenuHeading>Where is it?</MenuHeading>
          {plan.places.map(({ id, color, name }) => (
            <MenuItem
              key={id}
              icon={<span className={styles.dot} data-color={color} />}
              onClick={() => {
                close();
                handleCreate(id);
              }}
            >
              {displayName({ name })}
            </MenuItem>
          ))}
        </>
      )}
    </Popover>
  );
}
