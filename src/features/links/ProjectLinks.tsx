import { CornerDownRight, Hourglass } from 'lucide-react';
import { useState } from 'react';
import { projectRef, stepRef } from '../../../shared/links.ts';
import { type Plan, type Project, stepsOf } from '../../../shared/plan.ts';
import { Button } from '../../components/Button.tsx';
import { displayName } from '../../lib/text.ts';
import type { ChoiceGroup } from './choices.ts';
import { LinkField } from './LinkField.tsx';
import styles from './ProjectLinks.module.css';
import { colorOf, useLinkField } from './useLinkField.ts';

/**
 * What a project waits for, and what waits for it. Only shown until one asks to change them: the
 * order of all projects depends on these links.
 */
export function ProjectLinks({ plan, project }: { plan: Plan; project: Project }) {
  const [isEditing, setIsEditing] = useState(false);
  const before = useLinkField(plan, projectRef(project.id), 'before');
  const after = useLinkField(plan, projectRef(project.id), 'after');

  return (
    <section>
      <header className={styles.header}>
        <h2>This project</h2>
        <Button onClick={() => setIsEditing(!isEditing)}>
          {isEditing ? 'Done' : 'Change links'}
        </Button>
      </header>
      <div className={styles.links}>
        {!isEditing && before.items.length + after.items.length === 0 && (
          <p className={styles.none}>Not linked to another project.</p>
        )}
        <LinkField
          icon={<Hourglass size={16} />}
          label="Comes after"
          items={before.items}
          groups={isEditing ? projectsThenSteps(plan, before.choice) : []}
          isEditing={isEditing}
        />
        <LinkField
          icon={<CornerDownRight size={16} />}
          label="Comes before"
          items={after.items}
          groups={isEditing ? projectsThenSteps(plan, after.choice) : []}
          isEditing={isEditing}
        />
      </div>
    </section>
  );
}

/** Whole projects by place, as they are the most common, then the steps of each project. */
function projectsThenSteps(
  plan: Plan,
  choice: ReturnType<typeof useLinkField>['choice'],
): ChoiceGroup[] {
  return [
    ...plan.places.map((place) => ({
      id: `place ${place.id}`,
      title: displayName(place),
      color: place.color,
      choices: plan.projects
        .filter(({ placeId }) => placeId === place.id)
        .flatMap((other) => choice(projectRef(other.id), displayName(other))),
    })),
    ...plan.projects.map((other) => ({
      id: `project ${other.id}`,
      title: `Steps of ${displayName(other)}`,
      color: colorOf(plan, other),
      choices: stepsOf(plan, other.id).flatMap((step) =>
        choice(stepRef(step.id), displayName(step)),
      ),
    })),
  ].filter(({ choices }) => choices.length > 0);
}
