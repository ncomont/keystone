import { expect, test } from 'vitest';
import { canLink } from './links.ts';
import { makeLinks } from './testing.ts';

const links = makeLinks(['a', 'b'], ['b', 'c']);

test('accepts a new link in the same direction', () => {
  expect(canLink(links, 'a', 'c')).toBe(true);
});

test.each([
  ['itself', 'a', 'a'],
  ['a duplicate', 'a', 'b'],
  ['a direct cycle', 'b', 'a'],
  ['an indirect cycle', 'c', 'a'],
])('refuses %s', (_label, blockerId, blockedId) => {
  expect(canLink(links, blockerId, blockedId)).toBe(false);
});
