import { expect, test } from 'vitest';
import { type ChoiceGroup, searchChoices } from './choices.ts';

function group(title: string, ...choices: string[]): ChoiceGroup {
  return {
    id: title,
    title,
    color: undefined,
    choices: choices.map((choice) => ({ key: choice, title: choice, onPick: () => {} })),
  };
}

const groups = [group('Électricité', 'Tableau', 'Prises'), group('Bathroom', 'Tiling', 'Tap')];

function found(search: string) {
  return searchChoices(groups, search).map(({ title, choices }) => [
    title,
    ...choices.map((choice) => choice.title),
  ]);
}

test('an empty search keeps everything', () => {
  expect(searchChoices(groups, ' ')).toEqual(groups);
});

test('ignores capitals and accents, and leaves out empty groups', () => {
  expect(found('TILING')).toEqual([['Bathroom', 'Tiling']]);
  expect(found('nothing')).toEqual([]);
});

test('the title of a group finds all of it, and more words narrow it down', () => {
  expect(found('electricite')).toEqual([['Électricité', 'Tableau', 'Prises']]);
  expect(found('prises elec')).toEqual([['Électricité', 'Prises']]);
});
