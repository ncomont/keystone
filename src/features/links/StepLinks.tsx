import { CornerDownRight, Hourglass } from 'lucide-react';
import { stepRef } from '../../../shared/links.ts';
import type { Plan, Project, Step } from '../../../shared/plan.ts';
import { LinkField } from './LinkField.tsx';
import { useLinkField } from './useLinkField.ts';

/** What a step waits for, and what waits for it, in its project or in others. */
export function StepLinks({ plan, step }: { plan: Plan; step: Step }) {
  const before = useLinkField(plan, stepRef(step.id), 'before');
  const after = useLinkField(plan, stepRef(step.id), 'after');
  const isOwn = ({ id }: Project) => id === step.projectId;
  const projects = [...plan.projects.filter(isOwn), ...plan.projects.filter((p) => !isOwn(p))];
  return (
    <>
      <LinkField
        icon={<Hourglass size={16} />}
        label="Comes after"
        items={before.items}
        groups={before.groupsOf(projects)}
        isEditing
      />
      <LinkField
        icon={<CornerDownRight size={16} />}
        label="Comes before"
        items={after.items}
        groups={after.groupsOf(projects)}
        isEditing
      />
    </>
  );
}
