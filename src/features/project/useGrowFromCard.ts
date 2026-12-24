import { type RefObject, useLayoutEffect, useRef } from 'react';

const DURATION_MS = 450;
const EASING = 'cubic-bezier(0.32, 0.72, 0, 1)';
const CARD_RADIUS = 20;
const SHEET_RADIUS = 24;

/**
 * Makes the sheet of a project grow out of its card, and shrink back into it.
 *
 * The sheet is progressively uncovered rather than scaled: the map inside measures its cards on
 * screen, and would get them wrong if it was scaled at that moment.
 */
export function useGrowFromCard(
  sheetRef: RefObject<HTMLElement | null>,
  projectId: string,
  isOpen: boolean,
  onClosed: () => void,
) {
  const cardArea = useRef<string | null>(null);

  // Only opening and closing start an animation.
  useLayoutEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    // The map behind moves while the sheet is open, so the starting point is also the way back.
    cardArea.current ??= areaOfCard(projectId, sheet);
    const closed = { clipPath: cardArea.current, opacity: 0.6 };
    const open = { clipPath: `inset(0 round ${SHEET_RADIUS}px)`, opacity: 1 };
    const animation = sheet.animate(isOpen ? [closed, open] : [open, { ...closed, opacity: 0 }], {
      duration: prefersReducedMotion() ? 0 : DURATION_MS,
      easing: EASING,
      fill: isOpen ? 'none' : 'forwards',
    });
    if (!isOpen) animation.onfinish = onClosed;
    return () => animation.cancel();
  }, [isOpen]);
}

/** The part of the sheet that covers the card; its center when the card is not on screen. */
function areaOfCard(projectId: string, sheet: HTMLElement): string {
  const card = document.querySelector(`[data-project-card="${CSS.escape(projectId)}"]`);
  if (!card) return `inset(20% round ${CARD_RADIUS}px)`;
  const from = card.getBoundingClientRect();
  const to = sheet.getBoundingClientRect();
  const sides = [
    from.top - to.top,
    to.right - from.right,
    to.bottom - from.bottom,
    from.left - to.left,
  ];
  return `inset(${sides.map((side) => `${side}px`).join(' ')} round ${CARD_RADIUS}px)`;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
