import { CornerDownRight, Hourglass } from 'lucide-react';
import { blockedBy, blockersOf } from '../../../shared/links.ts';
import { linkSteps, unlinkSteps } from '../../../shared/operations.ts';
import { type Plan, type Step, stepsOf } from '../../../shared/plan.ts';
import { canLinkSteps } from '../../../shared/precedence.ts';
import { navigate } from '../../lib/route.ts';
import { displayName } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';
import { type ChoiceGroup, type LinkedItem, LinkField } from './LinkField.tsx';

/** What a step waits for, and what waits for it, in its project or in others. */
export function StepLinks({ plan, step }: { plan: Plan; step: Step }) {
  const change = usePlanStore((store) => store.change);
  const link = (blockerId: string, blockedId: string) =>
    change((current) => linkSteps(current, blockerId, blockedId));
  const unlink = (blockerId: string, blockedId: string) =>
    change((current) => unlinkSteps(current, blockerId, blockedId), 'Link removed');
  const open = (stepId: string) => navigate({ stepId });

  function toItem(other: Step): LinkedItem {
    const project = plan.projects.find(({ id }) => id === other.projectId);
    const isOutside = project && project.id !== step.projectId;
    return {
      id: other.id,
      title: displayName(other),
      detail: isOutside ? `in ${displayName(project)}` : undefined,
    };
  }

  return (
    <>
      <LinkField
        icon={<Hourglass size={16} />}
        label="Comes after"
        items={blockersOf(plan.steps, plan.stepLinks, step.id).map(toItem)}
        onOpen={open}
        editing={{
          groups: groupByProject(plan, step, (id) => canLinkSteps(plan, id, step.id)),
          onAdd: (id) => link(id, step.id),
          onRemove: (id) => unlink(id, step.id),
        }}
      />
      <LinkField
        icon={<CornerDownRight size={16} />}
        label="Comes before"
        items={blockedBy(plan.steps, plan.stepLinks, step.id).map(toItem)}
        onOpen={open}
        editing={{
          groups: groupByProject(plan, step, (id) => canLinkSteps(plan, step.id, id)),
          onAdd: (id) => link(step.id, id),
          onRemove: (id) => unlink(step.id, id),
        }}
      />
    </>
  );
}

/** Its own project first. */
function groupByProject(
  plan: Plan,
  step: Step,
  canPick: (stepId: string) => boolean,
): ChoiceGroup[] {
  const isOwn = ({ id }: { id: string }) => id === step.projectId;
  return [...plan.projects.filter(isOwn), ...plan.projects.filter((p) => !isOwn(p))]
    .map((project) => ({
      id: project.id,
      title: displayName(project),
      choices: stepsOf(plan, project.id)
        .filter(({ id }) => canPick(id))
        .map((other) => ({ id: other.id, title: displayName(other) })),
    }))
    .filter(({ choices }) => choices.length > 0);
}
