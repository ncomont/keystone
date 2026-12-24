import { Pencil, Trash2 } from 'lucide-react';
import {
  canRemovePlace,
  type PlaceChanges,
  removePlace,
  updatePlace,
} from '../../../shared/operations.ts';
import { PLACE_COLORS, type Place, type Plan } from '../../../shared/plan.ts';
import buttonStyles from '../../components/Button.module.css';
import { MenuItem } from '../../components/MenuItem.tsx';
import { Popover } from '../../components/Popover.tsx';
import { TextArea, TitleField } from '../../components/TextArea.tsx';
import { navigate } from '../../lib/route.ts';
import { displayName } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';
import styles from './PlaceMenu.module.css';

/** Title, color and notes of a place. Opens by itself for a new place. */
export function PlaceMenu({ plan, place }: { plan: Plan; place: Place }) {
  const change = usePlanStore((store) => store.change);

  function update(changes: PlaceChanges) {
    change((current) => updatePlace(current, place.id, changes));
  }

  function handleRemove() {
    change((current) => removePlace(current, place.id), `Deleted “${displayName(place)}”`);
    navigate({ placeId: null });
  }

  return (
    <Popover
      triggerClassName={buttonStyles.icon}
      trigger={<Pencil size={15} />}
      label="Edit place"
      opensAtStart={place.name === ''}
    >
      {(close) => (
        <div className={styles.form}>
          <TitleField
            className={styles.title}
            label="Place title"
            placeholder="New place"
            value={place.name}
            onChange={(name) => update({ name })}
            onConfirm={close}
          />
          <fieldset className={styles.colors} aria-label="Color">
            {PLACE_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                className={styles.color}
                data-color={color}
                aria-label={color}
                aria-pressed={color === place.color}
                onClick={() => update({ color })}
              />
            ))}
          </fieldset>
          <TextArea
            className={styles.notes}
            label="Notes"
            placeholder="Add notes"
            value={place.notes}
            onChange={(notes) => update({ notes })}
          />
          {canRemovePlace(plan, place.id) && (
            <MenuItem icon={<Trash2 size={16} />} isDestructive onClick={handleRemove}>
              Delete place
            </MenuItem>
          )}
        </div>
      )}
    </Popover>
  );
}
