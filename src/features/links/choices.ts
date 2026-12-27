import type { PlaceColor } from '../../../shared/plan.ts';

/** What a menu offers, in groups with a title. */
export interface Choice {
  /** Unique in its group. Not always an id: a project and a step may have the same. */
  key: string;
  title: string;
  onPick: () => void;
}

export interface ChoiceGroup {
  id: string;
  title: string;
  /** Of its place. */
  color: PlaceColor | undefined;
  choices: Choice[];
}

/** Keeps the choices that contain all the words, in their title or in the one of their group. */
export function searchChoices(groups: ChoiceGroup[], search: string): ChoiceGroup[] {
  const words = simplify(search).split(/\s+/);
  return groups
    .map((group) => ({
      ...group,
      choices: group.choices.filter(({ title }) => {
        const text = simplify(`${group.title} ${title}`);
        return words.every((word) => text.includes(word));
      }),
    }))
    .filter(({ choices }) => choices.length > 0);
}

/** Without capitals nor accents, which are often left out when searching. */
function simplify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}
