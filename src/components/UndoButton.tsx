import { Undo2 } from 'lucide-react';
import { useEffect } from 'react';
import { usePlanStore } from '../state/planStore.ts';
import { Button } from './Button.tsx';
import styles from './UndoButton.module.css';

/** Goes back one change per click, or per Cmd+Z. Absent while there is nothing to undo. */
export function UndoButton() {
  const lastChange = usePlanStore((store) => store.history.at(-1));
  const undoLastChange = usePlanStore((store) => store.undoLastChange);
  useUndoShortcut(undoLastChange);

  if (!lastChange) return null;
  return (
    <div className={styles.undo}>
      {lastChange.label && <output className={styles.label}>{lastChange.label}</output>}
      <Button onClick={undoLastChange}>
        <Undo2 size={16} />
        Undo
      </Button>
    </div>
  );
}

function useUndoShortcut(onUndo: () => void) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const isUndo = (event.metaKey || event.ctrlKey) && !event.shiftKey && event.key === 'z';
      // In a field, the browser undoes the typing itself.
      if (!isUndo || (event.target as Element).matches('input, textarea')) return;
      event.preventDefault();
      onUndo();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onUndo]);
}
