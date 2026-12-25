import type { ReactNode } from 'react';
import type { Forecast, PlanForecast } from '../../../shared/forecast.ts';
import { type Plan, type Project, type Step, stepsOf } from '../../../shared/plan.ts';
import { availableSteps, projectStatus } from '../../../shared/status.ts';
import { DelayNote } from '../../components/DelayNote.tsx';
import { EmptyMessage } from '../../components/EmptyMessage.tsx';
import { formatEuros } from '../../lib/money.ts';
import { navigate } from '../../lib/route.ts';
import { displayName, formatDate } from '../../lib/text.ts';
import { StepStatusMenu } from '../step/StepStatusMenu.tsx';
import { useOpenStep } from '../step/useOpenStep.ts';
import styles from './TodoList.module.css';

interface TodoListProps {
  plan: Plan;
  forecast: PlanForecast;
  projects: Project[];
}

interface Todo {
  step: Step;
  project: Project;
  forecast: Forecast | undefined;
}

/** What can be done now, most urgent first, and the projects that still need steps. */
export function TodoList({ plan, forecast, projects }: TodoListProps) {
  const todos = projects
    .flatMap((project) =>
      availableSteps(plan, project.id).map(
        (step): Todo => ({ step, project, forecast: forecast.steps.get(step.id) }),
      ),
    )
    .sort(byUrgency);
  const toDefine = projects.filter(
    (project) =>
      stepsOf(plan, project.id).length === 0 && projectStatus(plan, project) !== 'blocked',
  );
  const late = todos.filter((todo) => isLate(todo));
  const inProgress = todos.filter((t) => !isLate(t) && t.step.status === 'in_progress');
  const ready = todos.filter((t) => !isLate(t) && t.step.status === 'todo');

  if (todos.length + toDefine.length === 0) {
    return (
      <EmptyMessage
        title="Nothing to do right now"
        text="Steps show up here as soon as nothing blocks them."
      />
    );
  }

  const rows = (group: Todo[]) =>
    group.map((todo) => <TodoRow key={todo.step.id} plan={plan} {...todo} />);
  return (
    <div className={styles.scroller}>
      <div className={styles.page}>
        <Group title="Late" count={late.length}>
          {rows(late)}
        </Group>
        <Group title="In progress" count={inProgress.length}>
          {rows(inProgress)}
        </Group>
        <Group title="Ready to start" count={ready.length}>
          {rows(ready)}
        </Group>
        <Group title="Projects to break down into steps" count={toDefine.length}>
          {toDefine.map((project) => (
            <li key={project.id} className={styles.row} data-color={colorOf(plan, project)}>
              <button
                type="button"
                className={styles.open}
                onClick={() => navigate({ projectId: project.id })}
              >
                <strong>{displayName(project)}</strong>
              </button>
            </li>
          ))}
        </Group>
      </div>
    </div>
  );
}

function Group({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  if (count === 0) return null;
  return (
    <section>
      <h2 className={styles.heading}>{title}</h2>
      <ul className={styles.list}>{children}</ul>
    </section>
  );
}

function TodoRow({ plan, step, project, forecast }: Todo & { plan: Plan }) {
  const openStep = useOpenStep();
  return (
    <li className={styles.row} data-color={colorOf(plan, project)}>
      <button type="button" className={styles.open} onClick={() => openStep(step)}>
        <strong>{displayName(step)}</strong>
        <span className={styles.detail}>{displayName(project)}</span>
        <DelayNote forecast={forecast} />
      </button>
      <div className={styles.facts}>
        <span>{step.estimateCents !== null && formatEuros(step.estimateCents)}</span>
        <span>{step.dueDate && formatDate(step.dueDate)}</span>
        <StepStatusMenu plan={plan} step={step} />
      </div>
    </li>
  );
}

function isLate({ forecast }: Todo): boolean {
  return (forecast?.lateDays ?? 0) > 0;
}

function byUrgency(a: Todo, b: Todo): number {
  const due = ({ step }: Todo) => step.dueDate ?? '9999-12-31';
  return due(a).localeCompare(due(b));
}

function colorOf(plan: Plan, project: Project) {
  return plan.places.find(({ id }) => id === project.placeId)?.color;
}
