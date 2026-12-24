import { ChevronRight, MapPin } from 'lucide-react';
import { budgetOf } from '../../../shared/budget.ts';
import type { Forecast } from '../../../shared/forecast.ts';
import { updateProject } from '../../../shared/operations.ts';
import { type Place, type Plan, type Project, stepsOf } from '../../../shared/plan.ts';
import { projectStatus } from '../../../shared/status.ts';
import { DelayNote } from '../../components/DelayNote.tsx';
import { StatusBadge } from '../../components/StatusBadge.tsx';
import { TitleField } from '../../components/TextArea.tsx';
import { formatEuros } from '../../lib/money.ts';
import { navigate } from '../../lib/route.ts';
import { displayName, formatDay } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';
import styles from './ProjectCard.module.css';
import { ProjectMenu } from './ProjectMenu.tsx';
import { StepProgress } from './StepProgress.tsx';

interface ProjectCardProps {
  plan: Plan;
  project: Project;
  /** Shown only when given. */
  place: Place | undefined;
  forecast: Forecast | undefined;
}

export function ProjectCard({ plan, project, place, forecast }: ProjectCardProps) {
  const change = usePlanStore((store) => store.change);
  const steps = stepsOf(plan, project.id);
  const status = projectStatus(plan, project);
  const { forecastCents, unpricedSteps } = budgetOf(steps);

  return (
    <div className={styles.card} data-project-card={project.id}>
      <div className={styles.header}>
        <StatusBadge status={status} />
        <ProjectMenu project={project} />
      </div>
      <div>
        <TitleField
          className={styles.title}
          label="Project title"
          placeholder="New project"
          value={project.name}
          onChange={(name) => change((current) => updateProject(current, project.id, { name }))}
        />
        {place && (
          <span className={styles.place}>
            <MapPin size={13} strokeWidth={2.4} />
            {displayName(place)}
          </span>
        )}
      </div>
      <DelayNote forecast={forecast} />
      {steps.length > 0 && (
        <div className={styles.facts}>
          <strong>
            {unpricedSteps === steps.length ? 'No price yet' : formatEuros(forecastCents)}
          </strong>
          {forecast?.hasDueDate && forecast.bar && (
            <span>
              {project.dueDate ? 'Due' : 'Ends'} {formatDay(forecast.bar.end)}
            </span>
          )}
        </div>
      )}
      <button
        type="button"
        className={`nodrag ${styles.open}`}
        aria-label={`Open ${displayName(project)}`}
        onClick={() => navigate({ projectId: project.id })}
      >
        {steps.length > 0 ? <StepProgress steps={steps} /> : 'Add steps'}
        <ChevronRight size={16} strokeWidth={2.4} />
      </button>
    </div>
  );
}
