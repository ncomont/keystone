import { Plus } from 'lucide-react';
import { createPlace } from '../../../shared/create.ts';
import { addPlace } from '../../../shared/operations.ts';
import type { Place, Plan } from '../../../shared/plan.ts';
import { navigate } from '../../lib/route.ts';
import { displayName } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';
import { PlaceMenu } from './PlaceMenu.tsx';
import styles from './PlaceTabs.module.css';

interface PlaceTabsProps {
  plan: Plan;
  /** Absent when all places are shown. */
  current: Place | undefined;
}

export function PlaceTabs({ plan, current }: PlaceTabsProps) {
  const change = usePlanStore((store) => store.change);

  function handleAdd() {
    const place = createPlace(plan);
    change((plan) => addPlace(plan, place));
    openPlace(place.id);
  }

  return (
    <nav className={styles.tabs} aria-label="Places">
      <button
        type="button"
        className={styles.tab}
        aria-current={current ? undefined : 'page'}
        onClick={() => openPlace(null)}
      >
        All places
      </button>
      {plan.places.map((place) => (
        <span key={place.id} className={styles.place} data-color={place.color}>
          <button
            type="button"
            className={styles.tab}
            aria-current={place.id === current?.id ? 'page' : undefined}
            onClick={() => openPlace(place.id)}
          >
            <span className={styles.dot} />
            {displayName(place)}
          </button>
          {place.id === current?.id && <PlaceMenu key={place.id} plan={plan} place={place} />}
        </span>
      ))}
      <button type="button" className={styles.tab} onClick={handleAdd}>
        <Plus size={16} />
        New place
      </button>
    </nav>
  );
}

function openPlace(placeId: string | null) {
  navigate({ placeId, projectId: null });
}
