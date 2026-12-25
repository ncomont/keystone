import { CornerDownRight, Hourglass } from 'lucide-react';
import { useState } from 'react';
import { blockedBy, blockersOf } from '../../../shared/links.ts';
import { linkProjects, unlinkProjects } from '../../../shared/operations.ts';
import type { Plan, Project } from '../../../shared/plan.ts';
import { canLinkProjects } from '../../../shared/precedence.ts';
import { Button } from '../../components/Button.tsx';
import { navigate } from '../../lib/route.ts';
import { displayName } from '../../lib/text.ts';
import { usePlanStore } from '../../state/planStore.ts';
import { type ChoiceGroup, LinkField } from './LinkField.tsx';
import styles from './ProjectLinks.module.css';

/**
 * What a project waits for, and what waits for it. Only shown until one asks to change them: the
 * order of all projects depends on these links.
 */
export function ProjectLinks({ plan, project }: { plan: Plan; project: Project }) {
  const change = usePlanStore((store) => store.change);
  const [isEditing, setIsEditing] = useState(false);
  const blockers = blockersOf(plan.projects, plan.projectLinks, project.id);
  const blocked = blockedBy(plan.projects, plan.projectLinks, project.id);

  const link = (blockerId: string, blockedId: string) =>
    change((current) => linkProjects(current, blockerId, blockedId));
  const unlink = (blockerId: string, blockedId: string) =>
    change((current) => unlinkProjects(current, blockerId, blockedId), 'Link removed');
  const open = (projectId: string) => navigate({ projectId });

  return (
    <section>
      <header className={styles.header}>
        <h2>This project</h2>
        <Button onClick={() => setIsEditing(!isEditing)}>
          {isEditing ? 'Done' : 'Change links'}
        </Button>
      </header>
      <div className={styles.links}>
        {!isEditing && blockers.length + blocked.length === 0 && (
          <p className={styles.none}>Not linked to another project.</p>
        )}
        <LinkField
          icon={<Hourglass size={16} />}
          label="Comes after"
          items={blockers.map(toItem)}
          onOpen={open}
          editing={
            isEditing
              ? {
                  groups: groupByPlace(plan, project, (id) =>
                    canLinkProjects(plan, id, project.id),
                  ),
                  onAdd: (id) => link(id, project.id),
                  onRemove: (id) => unlink(id, project.id),
                }
              : undefined
          }
        />
        <LinkField
          icon={<CornerDownRight size={16} />}
          label="Comes before"
          items={blocked.map(toItem)}
          onOpen={open}
          editing={
            isEditing
              ? {
                  groups: groupByPlace(plan, project, (id) =>
                    canLinkProjects(plan, project.id, id),
                  ),
                  onAdd: (id) => link(project.id, id),
                  onRemove: (id) => unlink(project.id, id),
                }
              : undefined
          }
        />
      </div>
    </section>
  );
}

function groupByPlace(
  plan: Plan,
  project: Project,
  canPick: (projectId: string) => boolean,
): ChoiceGroup[] {
  return plan.places
    .map((place) => ({
      id: place.id,
      title: displayName(place),
      choices: plan.projects
        .filter(({ id, placeId }) => placeId === place.id && id !== project.id && canPick(id))
        .map(toItem),
    }))
    .filter(({ choices }) => choices.length > 0);
}

function toItem(project: Project) {
  return { id: project.id, title: displayName(project) };
}
