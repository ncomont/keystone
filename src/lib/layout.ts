import { useSyncExternalStore } from 'react';

/**
 * Phones get their own layout; tablets share that of computers, a little tighter. This is the only
 * place where the limits are defined: components use these hooks, and styles `[data-layout="phone"]`.
 */
const phone = window.matchMedia('(max-width: 640px), (max-height: 500px) and (pointer: coarse)');
const narrow = window.matchMedia('(max-width: 1180px)');

function applyLayout() {
  document.documentElement.dataset.layout = phone.matches ? 'phone' : 'wide';
}
applyLayout();
phone.addEventListener('change', applyLayout);

export function useIsPhone(): boolean {
  return useMatches(phone);
}

/** Whether the toolbar is too narrow for everything: on tablets, small windows and phones. */
export function useIsNarrow(): boolean {
  return useMatches(narrow);
}

function useMatches(query: MediaQueryList): boolean {
  return useSyncExternalStore(
    (onChange) => {
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => query.matches,
  );
}
