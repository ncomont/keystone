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
  /** The step opened on top of everything. On phones only: elsewhere, steps are edited on the map. */
  stepId: string | null;
}

/** Pages just before the current one, so that closing something goes back instead of piling up. */
let trail: string[] = [];
/** The page `navigate` is heading to, to tell it from the browser's own buttons. */
let destination: string | null = null;

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  return useMemo(() => parseRoute(hash), [hash]);
}

/** Changes the given parts of the route and keeps the others. */
export function navigate(changes: Partial<Route>): void {
  const current = parseRoute(window.location.hash);
  const next = { ...current, ...changes };
  const [from, to] = [formatRoute(current), formatRoute(next)];
  if (to === from) return;

  destination = to;
  const visited = trail.lastIndexOf(to);
  if (visited >= 0) {
    window.history.go(visited - trail.length);
  } else if (current.stepId && next.stepId) {
    // Going from step to step is a single visit: closing the last one leaves them all.
    window.location.replace(`#${to}`);
  } else {
    trail.push(from);
    window.location.hash = to;
  }
}

export function parseRoute(hash: string): Route {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  return {
    view: VIEWS.find((view) => view === params.get('view')) ?? 'map',
    placeId: params.get('place'),
    projectId: params.get('project'),
    stepId: params.get('step'),
  };
}

export function formatRoute({ view, placeId, projectId, stepId }: Route): string {
  const params = new URLSearchParams({ view });
  if (placeId) params.set('place', placeId);
  if (projectId) params.set('project', projectId);
  if (stepId) params.set('step', stepId);
  return params.toString();
}

function subscribe(onChange: () => void): () => void {
  function handleHashChange() {
    const page = formatRoute(parseRoute(window.location.hash));
    const visited = trail.lastIndexOf(page);
    if (visited >= 0) trail = trail.slice(0, visited);
    // Forward again, or an address typed by hand: what came before is unknown.
    else if (page !== destination) trail = [];
    destination = null;
    onChange();
  }
  window.addEventListener('hashchange', handleHashChange);
  return () => window.removeEventListener('hashchange', handleHashChange);
}
