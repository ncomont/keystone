import { useMemo, useSyncExternalStore } from 'react';

/** What is shown lives in the address, so the browser's back button and reloading work. */

export const VIEWS = ['map', 'timeline', 'todo'] as const;
export type View = (typeof VIEWS)[number];

export interface Route {
  view: View;
  /** `null` for all places. */
  placeId: string | null;
  /** The project opened on top of the view. */
  projectId: string | null;
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  return useMemo(() => parseRoute(hash), [hash]);
}

/** Changes the given parts of the route and keeps the others. */
export function navigate(changes: Partial<Route>): void {
  window.location.hash = formatRoute({ ...parseRoute(window.location.hash), ...changes });
}

export function parseRoute(hash: string): Route {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  return {
    view: VIEWS.find((view) => view === params.get('view')) ?? 'map',
    placeId: params.get('place'),
    projectId: params.get('project'),
  };
}

export function formatRoute({ view, placeId, projectId }: Route): string {
  const params = new URLSearchParams({ view });
  if (placeId) params.set('place', placeId);
  if (projectId) params.set('project', projectId);
  return params.toString();
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}
