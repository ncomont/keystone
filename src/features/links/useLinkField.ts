import { type ItemRef, projectRef, stepRef, unlocks, waitsFor } from '../../../shared/links.ts';
import { linkItems, unlinkItems } from '../../../shared/operations.ts';
import {
  type PlaceColor,
  type Plan,
  type Project,
  type Step,
  stepsOf,
} from '../../../shared/plan.ts';
import { canLinkItems } from '../../../shared/precedence.ts';
import { navigate } from '../../lib/route.ts';
import { displayName, WHOLE_PROJECT } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';
import type { Choice, ChoiceGroup } from './choices.ts';
import type { LinkedItem } from './LinkField.tsx';

/** One side of the links of a project or a step, ready for a `LinkField`. */
export function useLinkField(plan: Plan, item: ItemRef, side: 'before' | 'after') {
  const change = usePlanStore((store) => store.change);
  const linked = side === 'before' ? waitsFor(plan, item) : unlocks(plan, item);
  const inOrder = (other: ItemRef) =>
    side === 'before' ? ([other, item] as const) : ([item, other] as const);
  const ownProjectId = projectIdOf(plan, item);

  function unlink(other: ItemRef) {
    change((current) => unlinkItems(current, ...inOrder(other)), 'Link removed');
  }

  function projectItem(project: Project): LinkedItem {
    const ref = projectRef(project.id);
    return {
      key: keyOf(ref),
      title: displayName(project),
      // Between projects, it goes without saying.
      detail: item.type === 'step' ? WHOLE_PROJECT : undefined,
      onOpen: () => navigate({ projectId: project.id, stepId: null }),
      onRemove: () => unlink(ref),
    };
  }

  function stepItem(step: Step): LinkedItem {
    const ref = stepRef(step.id);
    const project = plan.projects.find(({ id }) => id === step.projectId);
    const isOutside = project && project.id !== ownProjectId;
    return {
      key: keyOf(ref),
      title: displayName(step),
      detail: isOutside ? `in ${displayName(project)}` : undefined,
      onOpen: () => navigate({ stepId: step.id }),
      onRemove: () => unlink(ref),
    };
  }

  /** Nothing when the link would create a deadlock. */
  function choice(ref: ItemRef, title: string): Choice[] {
    if (!canLinkItems(plan, ...inOrder(ref))) return [];
    const onPick = () => change((current) => linkItems(current, ...inOrder(ref)));
    return [{ key: keyOf(ref), title, onPick }];
  }

  /** For each project, itself as a whole and its steps. */
  function groupsOf(projects: Project[]): ChoiceGroup[] {
    return projects
      .map((project) => ({
        id: project.id,
        title: displayName(project),
        color: colorOf(plan, project),
        choices: [
          ...choice(projectRef(project.id), WHOLE_PROJECT),
          ...stepsOf(plan, project.id).flatMap((step) =>
            choice(stepRef(step.id), displayName(step)),
          ),
        ],
      }))
      .filter(({ choices }) => choices.length > 0);
  }

  return {
    ownProjectId,
    items: [...linked.projects.map(projectItem), ...linked.steps.map(stepItem)],
    choice,
    groupsOf,
  };
}

/** The other projects and their steps that a project or a step can wait for. */
export function useOutsideBlockers(plan: Plan, item: ItemRef): ChoiceGroup[] {
  const { groupsOf, ownProjectId } = useLinkField(plan, item, 'before');
  return groupsOf(plan.projects.filter(({ id }) => id !== ownProjectId));
}

export function colorOf(plan: Plan, project: Project): PlaceColor | undefined {
  return plan.places.find(({ id }) => id === project.placeId)?.color;
}

/** A project is its own. */
function projectIdOf(plan: Plan, { type, id }: ItemRef): string | undefined {
  return type === 'project' ? id : plan.steps.find((step) => step.id === id)?.projectId;
}

/** A project and a step may have the same id. */
function keyOf({ type, id }: ItemRef): string {
  return `${type} ${id}`;
}
