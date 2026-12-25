import { useEffect } from 'react';
import type { Project, Step } from '../../shared/plan.ts';
import { usePlanStore } from './planStore.ts';

/** What can be filled in at the moment, wherever that is. */
interface Screen {
  /** Whether projects are cards with fields, as on the map of computers. */
  hasProjectCards: boolean;
  /** The place shown, or all of them. */
  placeId: string | undefined;
  /** The open project, including while it closes. */
  projectId: string | null;
  /** The step opened by itself, on phones. */
  stepId: string | null;
  /** Whether the steps of the open project are cards with fields. */
  hasStepCards: boolean;
}

/** Leaves the drafts that are no longer on screen. The map leaves those one turns away from. */
export function useLeaveDrafts(screen: Screen) {
  const { hasProjectCards, placeId, projectId, stepId, hasStepCards } = screen;

  useEffect(() => {
    const { plan, drafts, leave } = usePlanStore.getState();
    const isShown = (project: Project) =>
      project.id === projectId || (hasProjectCards && (!placeId || project.placeId === placeId));
    const isStepShown = (step: Step) =>
      step.id === stepId || (hasStepCards && step.projectId === projectId);
    const shownIds = new Set(
      [...plan.projects.filter(isShown), ...plan.steps.filter(isStepShown)].map(({ id }) => id),
    );
    leave(drafts.map(({ id }) => id).filter((id) => !shownIds.has(id)));
  }, [hasProjectCards, placeId, projectId, stepId, hasStepCards]);
}
