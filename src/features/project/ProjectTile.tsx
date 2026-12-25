import { budgetOf } from '../../../shared/budget.ts';
import type { Forecast } from '../../../shared/forecast.ts';
import { type Place, type Plan, type Project, stepsOf } from '../../../shared/plan.ts';
import { projectStatus } from '../../../shared/status.ts';
import { DelayNote } from '../../components/DelayNote.tsx';
import { PlaceLabel } from '../../components/PlaceLabel.tsx';
import { StatusBadge } from '../../components/StatusBadge.tsx';
import { formatEuros } from '../../lib/money.ts';
import { navigate } from '../../lib/route.ts';
import { displayName, formatDay } from '../../lib/text.ts';
import tileStyles from '../flow/Tile.module.css';
import styles from './ProjectTile.module.css';
import { StepProgress } from './StepProgress.tsx';

interface ProjectTileProps {
  plan: Plan;
  project: Project;
  /** Shown only when given. */
  place: Place | undefined;
  forecast: Forecast | undefined;
}

/** A project on phones: what its card says, without fields. */
export function ProjectTile({ plan, project, place, forecast }: ProjectTileProps) {
  const steps = stepsOf(plan, project.id);
  const { forecastCents, unpricedSteps } = budgetOf(steps);

  return (
    <div className={tileStyles.tile}>
      <div className={tileStyles.facts}>
        <StatusBadge status={projectStatus(plan, project)} isPlain />
        {forecast?.hasDueDate && forecast.bar && <span>{formatDay(forecast.bar.end)}</span>}
      </div>
      <button
        type="button"
        className={tileStyles.open}
        onClick={() => navigate({ projectId: project.id })}
      >
        {displayName(project)}
      </button>
      {place && <PlaceLabel place={place} />}
      <DelayNote forecast={forecast} />
      {steps.length > 0 ? (
        <div className={tileStyles.facts}>
          <strong>
            {unpricedSteps === steps.length ? 'No price yet' : formatEuros(forecastCents)}
          </strong>
          <span className={styles.progress}>
            <StepProgress steps={steps} />
          </span>
        </div>
      ) : (
        <span className={styles.empty}>No steps yet</span>
      )}
    </div>
  );
}
