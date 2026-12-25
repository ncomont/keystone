import { Pencil } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { Place, Plan } from '../../../shared/plan.ts';
import { navigate } from '../../lib/route.ts';
import { displayName } from '../../lib/text.ts';
import { NewPlaceButton } from './NewPlaceButton.tsx';
import { PlaceMenu } from './PlaceMenu.tsx';
import styles from './PlaceTabs.module.css';

interface PlaceTabsProps {
  plan: Plan;
  /** Absent when all places are shown. */
  current: Place | undefined;
}

export function PlaceTabs({ plan, current }: PlaceTabsProps) {
  const tabsRef = useRef<HTMLElement>(null);

  // With many places or a narrow screen, some tabs are out of sight.
  useEffect(() => {
    const tab = tabsRef.current?.querySelector('[aria-current]');
    tab?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [current?.id]);

  return (
    <nav ref={tabsRef} className={styles.tabs} aria-label="Places">
      <button
        type="button"
        className={`${styles.pill} ${styles.tab}`}
        aria-current={current ? undefined : 'page'}
        onClick={() => openPlace(null)}
      >
        All places
      </button>
      {plan.places.map((place) => (
        <PlaceTab key={place.id} plan={plan} place={place} isCurrent={place.id === current?.id} />
      ))}
      <NewPlaceButton plan={plan} className={`${styles.pill} ${styles.tab}`} />
    </nav>
  );
}

/** Once open, the pencil that edits the place stands where its dot was: nothing moves. */
function PlaceTab({ plan, place, isCurrent }: { plan: Plan; place: Place; isCurrent: boolean }) {
  const open = () => openPlace(place.id);
  if (!isCurrent) {
    return (
      <button
        type="button"
        className={`${styles.pill} ${styles.place}`}
        data-color={place.color}
        onClick={open}
      >
        <span className={styles.mark}>
          <span className={styles.dot} />
        </span>
        {displayName(place)}
      </button>
    );
  }
  return (
    <span className={styles.pill} data-color={place.color} data-current>
      <PlaceMenu
        plan={plan}
        place={place}
        triggerClassName={styles.edit}
        trigger={
          <span className={styles.mark}>
            <Pencil size={13} strokeWidth={2.4} />
          </span>
        }
      />
      <button type="button" className={styles.title} aria-current="page" onClick={open}>
        {displayName(place)}
      </button>
    </span>
  );
}

function openPlace(placeId: string | null) {
  navigate({ placeId, projectId: null });
}
