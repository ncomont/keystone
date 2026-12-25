import { type ReactNode, useMemo } from 'react';
import { createProject } from '../../../shared/create.ts';
import type { PlanForecast } from '../../../shared/forecast.ts';
import { addProject, linkProjects } from '../../../shared/operations.ts';
import type { Plan, Project } from '../../../shared/plan.ts';
import { positionAfter } from '../../../shared/positions.ts';
import { partialLinks } from '../../../shared/status.ts';
import { navigate } from '../../lib/route.ts';
import { usePlanStore } from '../../state/planStore.ts';
import { ProjectTile } from '../project/ProjectTile.tsx';
import { Flow, type FlowItem } from './Flow.tsx';
import styles from './ProjectsFlow.module.css';

interface ProjectsFlowProps {
  plan: Plan;
  forecast: PlanForecast;
  /** The projects to show, among those of the plan. */
  projects: Project[];
  /** Useful when projects of several places are mixed. */
  showPlaces: boolean;
  emptyMessage: ReactNode;
}

export function ProjectsFlow(props: ProjectsFlowProps) {
  const { plan, forecast, projects, showPlaces, emptyMessage } = props;
  const change = usePlanStore((store) => store.change);
  const items = useMemo(
    () =>
      projects.map((project): FlowItem => {
        const place = plan.places.find(({ id }) => id === project.placeId);
        return {
          id: project.id,
          position: project.position,
          color: place?.color ?? 'ocean',
          tile: (
            <ProjectTile
              plan={plan}
              project={project}
              place={showPlaces ? place : undefined}
              forecast={forecast.projects.get(project.id)}
            />
          ),
        };
      }),
    [plan, forecast, projects, showPlaces],
  );
  const dashed = useMemo(() => partialLinks(plan), [plan]);

  function handleAddNext(previousId: string) {
    const previous = plan.projects.find(({ id }) => id === previousId);
    if (!previous) return;
    const next = createProject(previous.placeId, positionAfter(plan.projects, previous));
    change((current) => linkProjects(addProject(current, next), previousId, next.id));
    navigate({ projectId: next.id });
  }

  return (
    <div className={styles.scroller}>
      <Flow
        items={items}
        links={plan.projectLinks}
        partialLinks={dashed}
        addNextLabel="Add the next project"
        isTinted
        emptyMessage={emptyMessage}
        onAddNext={handleAddNext}
      />
    </div>
  );
}
