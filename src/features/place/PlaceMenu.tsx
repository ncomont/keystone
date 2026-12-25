import { Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  canRemovePlace,
  type PlaceChanges,
  removePlace,
  updatePlace,
} from '../../../shared/operations.ts';
import type { Place, Plan } from '../../../shared/plan.ts';
import { MenuItem } from '../../components/MenuItem.tsx';
import { Popover } from '../../components/Popover.tsx';
import { navigate } from '../../lib/route.ts';
import { displayName } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';
import { PlaceForm } from './PlaceForm.tsx';

interface PlaceMenuProps {
  plan: Plan;
  place: Place;
  /** Content of the button that opens it. */
  trigger: ReactNode;
  triggerClassName: string | undefined;
}

/** Title, color and notes of a place. The place already exists: see `NewPlaceButton`. */
export function PlaceMenu({ plan, place, trigger, triggerClassName }: PlaceMenuProps) {
  const change = usePlanStore((store) => store.change);

  function update(changes: PlaceChanges) {
    change((current) => updatePlace(current, place.id, changes));
  }

  function handleRemove() {
    change((current) => removePlace(current, place.id), `Deleted “${displayName(place)}”`);
    navigate({ placeId: null });
  }

  return (
    <Popover triggerClassName={triggerClassName} trigger={trigger} label="Edit place">
      {(close) => (
        <PlaceForm place={place} onChange={update} onConfirm={close}>
          {canRemovePlace(plan, place.id) && (
            <MenuItem icon={<Trash2 size={16} />} isDestructive onClick={handleRemove}>
              Delete place
            </MenuItem>
          )}
        </PlaceForm>
      )}
    </Popover>
  );
}
