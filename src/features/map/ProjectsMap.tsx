import { type ReactNode, useMemo } from 'react';
import { createProject } from '../../../shared/create.ts';
import type { PlanForecast } from '../../../shared/forecast.ts';
import {
  addProject,
  linkProjects,
  moveProjects,
  unlinkProjects,
} from '../../../shared/operations.ts';
import type { Plan, Project } from '../../../shared/plan.ts';
import { positionAfter } from '../../../shared/positions.ts';
import { canLinkProjects } from '../../../shared/precedence.ts';
import { partialLinks } from '../../../shared/status.ts';
import { navigate } from '../../lib/route.ts';
import { usePlanStore } from '../../state/planStore.ts';
import { ProjectCard } from '../project/ProjectCard.tsx';
import { DependencyMap, type MapItem } from './DependencyMap.tsx';

interface ProjectsMapProps {
  plan: Plan;
  forecast: PlanForecast;
  /** The projects to show, among those of the plan. */
  projects: Project[];
  /** Useful when projects of several places are mixed. */
  showPlaces: boolean;
  openProjectId: string | null;
  emptyMessage: ReactNode;
}

export function ProjectsMap(props: ProjectsMapProps) {
  const { plan, forecast, projects, showPlaces, openProjectId, emptyMessage } = props;
  const { change, leave } = usePlanStore();
  const items = useMemo(
    () =>
      projects.map((project): MapItem => {
        const place = plan.places.find(({ id }) => id === project.placeId);
        return {
          id: project.id,
          position: project.position,
          color: place?.color ?? 'ocean',
          card: (
            <ProjectCard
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

  function handleAddNext(previousId: string) {
    change((current) => {
      const previous = current.projects.find(({ id }) => id === previousId);
      if (!previous) return current;
      const next = createProject(previous.placeId, positionAfter(current.projects, previous));
      return linkProjects(addProject(current, next), previousId, next.id);
    });
  }

  return (
    <DependencyMap
      items={items}
      links={plan.projectLinks}
      partialLinks={partialLinks(plan)}
      canLink={(blocker, blocked) => canLinkProjects(plan, blocker, blocked)}
      addNextLabel="Add the next project"
      emptyMessage={emptyMessage}
      openItemId={openProjectId}
      onAddNext={handleAddNext}
      onTurnTo={(itemId) => leave(items.map(({ id }) => id).filter((id) => id !== itemId))}
      onMove={(positions) => change((current) => moveProjects(current, positions))}
      onLink={(blocker, blocked) => change((current) => linkProjects(current, blocker, blocked))}
      onUnlink={(blocker, blocked) =>
        change((current) => unlinkProjects(current, blocker, blocked), 'Link removed')
      }
      onOpen={(projectId) => navigate({ projectId })}
    />
  );
}
