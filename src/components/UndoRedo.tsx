import { Redo2, Undo2 } from 'lucide-react';
import { useEffect } from 'react';
import { usePlanStore } from '../state/planStore.ts';
import { Button } from './Button.tsx';
import styles from './UndoRedo.module.css';

/** Goes back or forward one change at a time. Each button is only there when it can be used. */
export function UndoRedo() {
  const { history, undone, undoLastChange, redoLastChange } = usePlanStore();
  const lastChange = history.at(-1);
  useShortcuts(undoLastChange, redoLastChange);

  return (
    <div className={styles.bar}>
      {lastChange?.label && (
        // Shown again for each change, as it fades away on phones.
        <output key={history.length} className={styles.label}>
          {lastChange.label}
        </output>
      )}
      {lastChange && (
        <Button aria-label="Undo" className={styles.undo} onClick={undoLastChange}>
          <Undo2 size={16} />
          <span className={styles.text}>Undo</span>
        </Button>
      )}
      {undone.length > 0 && (
        <Button aria-label="Redo" className={styles.redo} onClick={redoLastChange}>
          <Redo2 size={16} />
          <span className={styles.text}>Redo</span>
        </Button>
      )}
    </div>
  );
}

/** Cmd+Z and Cmd+Shift+Z. */
function useShortcuts(onUndo: () => void, onRedo: () => void) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const isShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z';
      if (!isShortcut || isTyping(event.target)) return;
      event.preventDefault();
      if (event.shiftKey) onRedo();
      else onUndo();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onUndo, onRedo]);
}

/** The browser undoes typing itself. */
function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
}
