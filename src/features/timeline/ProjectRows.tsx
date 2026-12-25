import { ChevronRight } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import type { Day } from '../../../shared/dates.ts';
import type { Forecast, PlanForecast } from '../../../shared/forecast.ts';
import { type Plan, type Project, stepsOf } from '../../../shared/plan.ts';
import { isProjectDone, isStepDone } from '../../../shared/status.ts';
import { navigate } from '../../lib/route.ts';
import { describeDelay, displayName, formatDay } from '../../lib/text.ts';
import { useOpenStep } from '../step/useOpenStep.ts';
import styles from './ProjectRows.module.css';
import { sortByStart } from './scale.ts';

interface ProjectRowsProps {
  plan: Plan;
  forecast: PlanForecast;
  project: Project;
  rangeStart: Day;
}

/** A project, and its steps once expanded. */
export function ProjectRows({ plan, forecast, project, rangeStart }: ProjectRowsProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const steps = sortByStart(stepsOf(plan, project.id), forecast.steps);
  const color = plan.places.find(({ id }) => id === project.placeId)?.color;
  const openStep = useOpenStep();

  return (
    <div className={styles.project} data-color={color}>
      <Row
        name={displayName(project)}
        forecast={forecast.projects.get(project.id)}
        isDone={isProjectDone(plan, project)}
        rangeStart={rangeStart}
        onOpen={() => navigate({ projectId: project.id })}
      >
        <button
          type="button"
          className={styles.toggle}
          aria-label={`Steps of ${displayName(project)}`}
          aria-expanded={isExpanded}
          disabled={steps.length === 0}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <ChevronRight size={16} strokeWidth={2.4} />
        </button>
      </Row>
      {isExpanded &&
        steps.map((step) => (
          <Row
            key={step.id}
            name={displayName(step)}
            forecast={forecast.steps.get(step.id)}
            isDone={isStepDone(step)}
            isStep
            rangeStart={rangeStart}
            onOpen={() => openStep(step)}
          />
        ))}
    </div>
  );
}

interface RowProps {
  name: string;
  forecast: Forecast | undefined;
  isDone: boolean;
  isStep?: boolean;
  rangeStart: Day;
  onOpen: () => void;
  /** Comes before the name. */
  children?: ReactNode;
}

function Row({ name, forecast, isDone, isStep, rangeStart, onOpen, children }: RowProps) {
  const delay = forecast ? describeDelay(forecast) : null;
  return (
    <div className={styles.row} data-step={isStep}>
      <div className={styles.name}>
        {children}
        <button type="button" className={styles.open} onClick={onOpen}>
          <span className={styles.title}>{name}</span>
          {delay && <span className={styles.delay}>{delay}</span>}
        </button>
      </div>
      <div className={styles.track}>
        {forecast?.bar && (
          <Bar
            name={name}
            forecast={forecast}
            bar={forecast.bar}
            {...{ isDone, rangeStart, onOpen }}
          />
        )}
      </div>
    </div>
  );
}

interface BarProps {
  name: string;
  forecast: Forecast;
  bar: { start: Day; end: Day };
  isDone: boolean;
  rangeStart: Day;
  onOpen: () => void;
}

/** The planned days, followed by the days it is expected to run over. */
function Bar({ name, forecast, bar, isDone, rangeStart, onOpen }: BarProps) {
  const { expectedEnd, hasDueDate, lateDays } = forecast;
  const lateUntil = lateDays > 0 && expectedEnd !== null ? Math.max(expectedEnd, bar.end) : bar.end;
  const days = (count: number) => `calc(var(--day) * ${count})`;

  return (
    <button
      type="button"
      className={styles.bar}
      data-done={isDone}
      data-estimated={!hasDueDate}
      style={{ left: days(bar.start - rangeStart), width: days(lateUntil - bar.start + 1) }}
      title={`${name}: ${formatDay(bar.start)} to ${formatDay(bar.end)}`}
      onClick={onOpen}
    >
      <span className={styles.planned} style={{ width: days(bar.end - bar.start + 1) }} />
      {lateUntil > bar.end && <span className={styles.late} />}
      <span className={styles.end}>
        {lateUntil > bar.end ? `Expected ${formatDay(lateUntil)}` : formatDay(bar.end)}
      </span>
    </button>
  );
}
