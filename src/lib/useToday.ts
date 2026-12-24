import { useSyncExternalStore } from 'react';
import { currentDay, type Day } from '../../shared/dates.ts';

const CHECK_INTERVAL_MS = 60_000;

/** Stays right when the page is left open overnight. */
export function useToday(): Day {
  return useSyncExternalStore(subscribe, () => currentDay());
}

function subscribe(onChange: () => void): () => void {
  const timer = setInterval(onChange, CHECK_INTERVAL_MS);
  return () => clearInterval(timer);
}
