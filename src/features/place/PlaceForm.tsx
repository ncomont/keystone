import type { ReactNode } from 'react';
import type { PlaceChanges } from '../../../shared/operations.ts';
import { PLACE_COLORS, type Place } from '../../../shared/plan.ts';
import { TextArea, TitleField } from '../../components/TextArea.tsx';
import styles from './PlaceForm.module.css';

interface PlaceFormProps {
  place: Place;
  onChange: (changes: PlaceChanges) => void;
  /** Enter in the title. */
  onConfirm: () => void;
  /** Actions, below the fields. */
  children: ReactNode;
}

/** Title, color and notes, for a new place as for an existing one. */
export function PlaceForm({ place, onChange, onConfirm, children }: PlaceFormProps) {
  return (
    <div className={styles.form}>
      <TitleField
        className={styles.title}
        label="Place title"
        placeholder="New place"
        value={place.name}
        onChange={(name) => onChange({ name })}
        onConfirm={onConfirm}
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
            onClick={() => onChange({ color })}
          />
        ))}
      </fieldset>
      <TextArea
        className={styles.notes}
        label="Notes"
        placeholder="Add notes"
        value={place.notes}
        onChange={(notes) => onChange({ notes })}
      />
      {children}
    </div>
  );
}
