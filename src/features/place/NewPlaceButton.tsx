import { Plus } from 'lucide-react';
import { useState } from 'react';
import { createPlace } from '../../../shared/create.ts';
import { addPlace, type PlaceChanges } from '../../../shared/operations.ts';
import type { Plan } from '../../../shared/plan.ts';
import { Button } from '../../components/Button.tsx';
import { Popover } from '../../components/Popover.tsx';
import { navigate } from '../../lib/route.ts';
import { usePlanStore } from '../../state/planStore.ts';
import { PlaceForm } from './PlaceForm.tsx';

/** The place is only added once it has a title. Leaving the title empty, or Escape, adds nothing. */
export function NewPlaceButton({ plan, className }: { plan: Plan; className: string | undefined }) {
  const change = usePlanStore((store) => store.change);
  const [changes, setChanges] = useState<PlaceChanges>({});
  const draft = { ...createPlace(plan), ...changes };
  const hasTitle = draft.name.trim() !== '';

  function handleClose() {
    if (hasTitle) {
      const place = { ...draft, name: draft.name.trim() };
      change((current) => addPlace(current, place));
      navigate({ placeId: place.id, projectId: null });
    }
    setChanges({});
  }

  return (
    <Popover
      triggerClassName={className}
      trigger={
        <>
          <Plus size={16} />
          New place
        </>
      }
      onClose={handleClose}
    >
      {(close) => (
        // biome-ignore lint/a11y/noStaticElementInteractions: Escape comes from the fields inside.
        <div
          onKeyDown={(event) => {
            if (event.key === 'Escape') setChanges({});
          }}
        >
          <PlaceForm
            place={draft}
            onChange={(more) => setChanges({ ...changes, ...more })}
            onConfirm={close}
          >
            <Button variant="primary" disabled={!hasTitle} onClick={close}>
              Create place
            </Button>
          </PlaceForm>
        </div>
      )}
    </Popover>
  );
}
