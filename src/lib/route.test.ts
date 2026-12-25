import { expect, test } from 'vitest';
import { formatRoute, parseRoute, type Route } from './route.ts';

test('survives a round trip through the address', () => {
  const route: Route = { view: 'timeline', placeId: 'house', projectId: 'roof', stepId: 'tiles' };
  expect(parseRoute(`#${formatRoute(route)}`)).toEqual(route);
});

test('falls back to the map of all places', () => {
  const home: Route = { view: 'map', placeId: null, projectId: null, stepId: null };
  expect(parseRoute('')).toEqual(home);
  expect(parseRoute('#view=unknown')).toEqual(home);
});
