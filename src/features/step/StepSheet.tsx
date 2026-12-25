import { ChevronRight, Plus, X } from 'lucide-react';
import { type RefObject, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import type { PlanForecast } from '../../../shared/forecast.ts';
import type { Plan, Step } from '../../../shared/plan.ts';
import { Button, IconButton } from '../../components/Button.tsx';
import { navigate } from '../../lib/route.ts';
import { displayName } from '../../lib/text.ts';
import { useAddNextStep } from '../flow/StepsFlow.tsx';
import { StepLinks } from '../links/StepLinks.tsx';
import { StepDetails } from './StepDetails.tsx';
import { StepMenu } from './StepMenu.tsx';
import styles from './StepSheet.module.css';
import { StepStatusMenu } from './StepStatusMenu.tsx';
import { useSwipeDown } from './useSwipeDown.ts';

interface StepSheetProps {
  plan: Plan;
  forecast: PlanForecast;
  /** Absent when closed. */
  step: Step | undefined;
  /** Whether the project of the step is what the sheet covers. */
  isInProject: boolean;
}

/** On phones, a step with all its fields, rising from the bottom of the screen. */
export function StepSheet({ plan, forecast, step, isInProject }: StepSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const swipe = useSwipeDown(dialogRef, close);
  const addNextStep = useAddNextStep(plan);
  useOpen(dialogRef, step);

  // Still shown while the sheet goes down.
  const [shown, setShown] = useState(step);
  if (step && step !== shown) setShown(step);
  const project = plan.projects.find(({ id }) => id === shown?.projectId);
  const color = plan.places.find(({ id }) => id === project?.placeId)?.color;

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the Escape key already closes a dialog
    <dialog
      ref={dialogRef}
      className={styles.sheet}
      data-color={color}
      aria-label={shown && displayName(shown)}
      tabIndex={-1}
      onCancel={(event) => {
        // Also fired by what is inside, such as menus.
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        close();
      }}
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      {shown && (
        <div key={shown.id} className={styles.content}>
          <header className={styles.header} {...swipe}>
            <StepStatusMenu plan={plan} step={shown} />
            <span className={styles.actions}>
              <StepMenu plan={plan} step={shown} />
              <IconButton label="Close step" onClick={close}>
                <X size={20} />
              </IconButton>
            </span>
          </header>
          <div className={styles.body}>
            {project && !isInProject && (
              <button
                type="button"
                className={styles.project}
                onClick={() => navigate({ projectId: project.id, stepId: null })}
              >
                {displayName(project)}
                <ChevronRight size={15} strokeWidth={2.4} />
              </button>
            )}
            <StepDetails step={shown} forecast={forecast.steps.get(shown.id)}>
              <div>
                <StepLinks plan={plan} step={shown} />
              </div>
            </StepDetails>
          </div>
          <footer className={styles.footer}>
            <Button variant="primary" onClick={() => addNextStep(shown)}>
              <Plus size={17} strokeWidth={2.4} />
              Add the next step
            </Button>
          </footer>
        </div>
      )}
    </dialog>
  );
}

function close() {
  navigate({ stepId: null });
}

function useOpen(dialogRef: RefObject<HTMLDialogElement | null>, step: Step | undefined) {
  const isOpen = step !== undefined;

  /** The title of a new step gets the focus by itself. Otherwise the browser would choose a button. */
  const focusUnlessNew = useEffectEvent((dialog: HTMLDialogElement) => {
    if (step?.name !== '') dialog.focus();
  });

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!isOpen) {
      dialog.close();
      return;
    }
    if (!dialog.open) dialog.showModal();
    focusUnlessNew(dialog);
  }, [dialogRef, isOpen]);
}
