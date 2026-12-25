import type { Place } from '../../shared/plan.ts';
import { displayName } from '../lib/text.ts';
import styles from './PlaceLabel.module.css';

/** The title of a place, in its color. */
export function PlaceLabel({ place }: { place: Place }) {
  return (
    <span className={styles.place} data-color={place.color}>
      {displayName(place)}
    </span>
  );
}
