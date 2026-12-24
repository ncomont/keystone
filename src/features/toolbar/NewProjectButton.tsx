import { Plus } from 'lucide-react';
import { createProject } from '../../../shared/create.ts';
import { addProject } from '../../../shared/operations.ts';
import type { Place, Plan } from '../../../shared/plan.ts';
import { positionBelow } from '../../../shared/positions.ts';
import buttonStyles from '../../components/Button.module.css';
import { Button } from '../../components/Button.tsx';
import { MenuHeading, MenuItem } from '../../components/MenuItem.tsx';
import { Popover } from '../../components/Popover.tsx';
import { navigate } from '../../lib/route.ts';
import { displayName } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';
import styles from './NewProjectButton.module.css';

interface NewProjectButtonProps {
  plan: Plan;
  /** Where to create it; asked when absent. */
  place: Place | undefined;
}

export function NewProjectButton({ plan, place }: NewProjectButtonProps) {
  const change = usePlanStore((store) => store.change);

  function handleCreate(placeId: string) {
    change((current) =>
      addProject(current, createProject(placeId, positionBelow(current.projects))),
    );
    navigate({ view: 'map', projectId: null });
  }

  const content = (
    <>
      <Plus size={17} strokeWidth={2.4} />
      New project
    </>
  );
  if (place) {
    return (
      <Button variant="primary" onClick={() => handleCreate(place.id)}>
        {content}
      </Button>
    );
  }
  return (
    <Popover
      triggerClassName={`${buttonStyles.button} ${buttonStyles.primary}`}
      trigger={content}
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
