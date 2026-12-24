import { Plus, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { budgetOf } from '../../../shared/budget.ts';
import { createStep } from '../../../shared/create.ts';
import type { PlanForecast } from '../../../shared/forecast.ts';
import { addStep, type ProjectChanges, updateProject } from '../../../shared/operations.ts';
import { type Plan, type Project, stepsOf } from '../../../shared/plan.ts';
import { positionBelow } from '../../../shared/positions.ts';
import { projectStatus } from '../../../shared/status.ts';
import { Button, IconButton } from '../../components/Button.tsx';
import { DateField } from '../../components/DateField.tsx';
import { DelayNote } from '../../components/DelayNote.tsx';
import { StatusBadge } from '../../components/StatusBadge.tsx';
import { TextArea, TitleField } from '../../components/TextArea.tsx';
import { formatEuros } from '../../lib/money.ts';
import { navigate } from '../../lib/route.ts';
import { displayName } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';
import { StepsMap } from '../map/StepsMap.tsx';
import { ProjectMenu } from './ProjectMenu.tsx';
import styles from './ProjectSheet.module.css';
import { useGrowFromCard } from './useGrowFromCard.ts';

interface ProjectSheetProps {
  plan: Plan;
  forecast: PlanForecast;
  project: Project;
  /** Becomes false while the sheet shrinks back into its card. */
  isOpen: boolean;
  onClosed: () => void;
}

/** The inside of a project: its card, enlarged, with the other projects still visible behind. */
export function ProjectSheet({ plan, forecast, project, isOpen, onClosed }: ProjectSheetProps) {
  const change = usePlanStore((store) => store.change);
  const sheetRef = useRef<HTMLElement>(null);
  useGrowFromCard(sheetRef, project.id, isOpen, onClosed);
  useEscape(close);

  const steps = stepsOf(plan, project.id);
  const color = plan.places.find(({ id }) => id === project.placeId)?.color ?? 'ocean';
  const { forecastCents, paidCents } = budgetOf(steps);

  function update(changes: ProjectChanges) {
    change((current) => updateProject(current, project.id, changes));
  }

  function handleAddStep() {
    const step = createStep(project.id, positionBelow(steps));
    change((current) => addStep(current, step));
  }

  const addStepButton = (
    <Button onClick={handleAddStep}>
      <Plus size={17} strokeWidth={2.4} />
      Add step
    </Button>
  );

  return (
    <>
      <button
        type="button"
        className={styles.backdrop}
        data-open={isOpen}
        aria-label="Back to all projects"
        tabIndex={-1}
        onClick={close}
      />
      <section
        ref={sheetRef}
        className={styles.sheet}
        data-color={color}
        aria-label={displayName(project)}
        inert={!isOpen}
      >
        <header className={styles.header}>
          <div className={styles.titleRow}>
            <TitleField
              className={styles.title}
              label="Project title"
              placeholder="New project"
              value={project.name}
              onChange={(name) => update({ name })}
            />
            {addStepButton}
            <ProjectMenu project={project} />
            <IconButton label="Close project" onClick={close}>
              <X size={20} />
            </IconButton>
          </div>
          <div className={styles.facts}>
            <StatusBadge status={projectStatus(plan, project)} />
            <Fact label="Planned" value={formatEuros(forecastCents)} />
            <Fact label="Paid" value={formatEuros(paidCents)} />
            <DateField
              label="Due"
              value={project.dueDate}
              onChange={(dueDate) => update({ dueDate })}
            />
            <TextArea
              className={styles.notes}
              label="Notes"
              placeholder="Add notes about this project"
              value={project.notes}
              onChange={(notes) => update({ notes })}
            />
            <div className={styles.delay}>
              <DelayNote forecast={forecast.projects.get(project.id)} />
            </div>
          </div>
        </header>
        <div className={styles.map}>
          <StepsMap
            plan={plan}
            forecast={forecast}
            projectId={project.id}
            color={color}
            emptyMessage={
              <>
                <div>
                  <h2>Break it down into steps</h2>
                  <p>Then link them in the order they have to be done.</p>
                </div>
                {addStepButton}
              </>
            }
          />
        </div>
      </section>
    </>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.fact}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function close() {
  navigate({ projectId: null });
}

/** Escape first closes an open menu, or leaves the field being edited. */
function useEscape(onEscape: () => void) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || document.querySelector(':popover-open')) return;
      if (document.activeElement instanceof HTMLElement && isTextField(document.activeElement)) {
        document.activeElement.blur();
      } else {
        onEscape();
      }
    }
    // Before the browser itself closes the menu.
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [onEscape]);
}

function isTextField(element: HTMLElement): boolean {
  return element.matches('input, textarea');
}
