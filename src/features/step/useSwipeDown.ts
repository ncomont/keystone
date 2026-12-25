import { type PointerEvent, type RefObject, useRef } from 'react';

/** A smaller movement is a tap. */
const MIN_MOVE = 6;
/** Closes past this distance, or sooner with a quick flick. */
const CLOSING_DISTANCE = 110;
const CLOSING_SPEED = 0.5;

/** Lets a sheet be pulled down by the element given these handlers. */
export function useSwipeDown(sheetRef: RefObject<HTMLElement | null>, onClose: () => void) {
  const start = useRef<{ y: number; time: number } | null>(null);

  function moveSheet(distance: number | null) {
    const style = sheetRef.current?.style;
    if (!style) return;
    style.transform = distance === null ? '' : `translateY(${distance}px)`;
    style.transition = distance === null ? '' : 'none';
  }

  function handleEnd(event: PointerEvent, canClose: boolean) {
    if (!start.current) return;
    const distance = event.clientY - start.current.y;
    const speed = distance / (event.timeStamp - start.current.time);
    start.current = null;
    moveSheet(null);
    const isFlick = speed > CLOSING_SPEED && distance > MIN_MOVE * 4;
    if (canClose && (distance > CLOSING_DISTANCE || isFlick)) onClose();
  }

  return {
    onPointerDown: (event: PointerEvent) => {
      // Not from a menu, which is drawn elsewhere but belongs to the header.
      const target = event.target as Element;
      if (target.closest('[popover]')) return;
      // A quick movement leaves the header at once. Capturing would take their clicks from buttons.
      if (!target.closest('button')) event.currentTarget.setPointerCapture(event.pointerId);
      start.current = { y: event.clientY, time: event.timeStamp };
    },
    onPointerMove: (event: PointerEvent) => {
      if (!start.current) return;
      const distance = event.clientY - start.current.y;
      if (distance >= MIN_MOVE) moveSheet(distance);
    },
    onPointerUp: (event: PointerEvent) => handleEnd(event, true),
    onPointerCancel: (event: PointerEvent) => handleEnd(event, false),
  };
}
