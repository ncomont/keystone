import { type ReactNode, type ToggleEvent, useId, useLayoutEffect, useRef, useState } from 'react';
import styles from './Popover.module.css';

const GAP = 6;
const SCREEN_MARGIN = 10;

interface PopoverProps {
  /** Content of the button that opens the popover. */
  trigger: ReactNode;
  triggerClassName?: string;
  /** Needed when the trigger is only an icon. */
  label?: string;
  /** Which side of the trigger the popover lines up with. */
  align?: 'start' | 'end';
  /** Called however it closes: a click outside, Escape, or its own content. */
  onClose?: () => void;
  /** Built only while open. */
  children: (close: () => void) => ReactNode;
}

/**
 * A button and the panel it opens. The browser's own popovers appear above everything, whatever
 * the zoom of the map, and close on Escape or on a click outside.
 */
export function Popover(props: PopoverProps) {
  const { trigger, triggerClassName, label, align = 'start', onClose, children } = props;
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  // Its size is only known once open, and changes with its content.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!isOpen || !panel) return;
    const observer = new ResizeObserver(() => keepOnScreen(panel));
    observer.observe(panel);
    return () => observer.disconnect();
  }, [isOpen]);

  function handleBeforeToggle(event: ToggleEvent) {
    if (event.newState !== 'open' || !triggerRef.current || !panelRef.current) return;
    placeNextTo(panelRef.current, triggerRef.current.getBoundingClientRect(), align);
    setIsOpen(true);
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`nodrag ${triggerClassName ?? ''}`}
        popoverTarget={id}
        aria-label={label}
        title={label}
      >
        {trigger}
      </button>
      <div
        ref={panelRef}
        id={id}
        popover="auto"
        // These classes keep the map from moving while using the panel.
        className={`nodrag nopan nowheel ${styles.panel}`}
        onBeforeToggle={handleBeforeToggle}
        onToggle={(event) => {
          setIsOpen(event.newState === 'open');
          if (event.newState !== 'open') onClose?.();
        }}
      >
        {isOpen && children(() => panelRef.current?.hidePopover())}
      </div>
    </>
  );
}

/** Below the trigger, or above it when it is in the lower half of the window. */
function placeNextTo(panel: HTMLElement, trigger: DOMRect, align: 'start' | 'end') {
  const { innerWidth, innerHeight } = window;
  const isLow = trigger.bottom > innerHeight * 0.6;
  const spaceAbove = trigger.top - GAP;
  const spaceBelow = innerHeight - trigger.bottom - GAP;
  Object.assign(panel.style, {
    top: isLow ? 'auto' : `${trigger.bottom + GAP}px`,
    bottom: isLow ? `${innerHeight - spaceAbove}px` : 'auto',
    left: align === 'start' ? `${trigger.left}px` : 'auto',
    right: align === 'end' ? `${innerWidth - trigger.right}px` : 'auto',
    maxHeight: `${(isLow ? spaceAbove : spaceBelow) - SCREEN_MARGIN}px`,
  });
}

function keepOnScreen(panel: HTMLElement) {
  const max = window.innerWidth - panel.offsetWidth - SCREEN_MARGIN;
  const left = Math.max(SCREEN_MARGIN, Math.min(panel.offsetLeft, max));
  if (left !== panel.offsetLeft) Object.assign(panel.style, { left: `${left}px`, right: 'auto' });
}
