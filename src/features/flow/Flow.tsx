import { Plus } from 'lucide-react';
import { type ReactNode, useEffect, useMemo, useRef } from 'react';
import type { Link, PlaceColor, Position } from '../../../shared/plan.ts';
import styles from './Flow.module.css';
import { Rails } from './Rails.tsx';
import { layOutFlow } from './rails.ts';

export interface FlowItem {
  id: string;
  position: Position;
  color: PlaceColor;
  tile: ReactNode;
}

interface FlowProps {
  items: FlowItem[];
  /** Links with items that are not shown are ignored. */
  links: Link[];
  /** Shown as dashed lines, for information only. */
  partialLinks?: Link[];
  addNextLabel: string;
  /** Cards take the color of their place. */
  isTinted?: boolean;
  /** Shown while there is nothing in the list. */
  emptyMessage: ReactNode;
  onAddNext: (previousId: string) => void;
}

/** The map, for phones: the same cards and links, from top to bottom in the order of the work. */
export function Flow(props: FlowProps) {
  const { items, links, partialLinks, addNextLabel, isTinted, emptyMessage, onAddNext } = props;
  const rows = useMemo(() => layOutFlow(items, links, partialLinks), [items, links, partialLinks]);
  const listRef = useRef<HTMLOListElement>(null);
  useShowNewItem(listRef, items);

  if (items.length === 0) return <div className={styles.empty}>{emptyMessage}</div>;

  const itemsById = new Map(items.map((item) => [item.id, item]));
  const lanes = rows.flatMap(({ lane, leaving }) => [lane, ...leaving.map((rail) => rail.lane)]);
  const laneCount = Math.max(...lanes) + 1;
  return (
    <ol ref={listRef} className={styles.flow}>
      {rows.map((row) => {
        const item = itemsById.get(row.id);
        if (!item) return null;
        return (
          <li key={row.id} className={styles.row} data-color={item.color} data-apart={row.isApart}>
            <Rails row={row} laneCount={laneCount} />
            <article className={styles.card} data-card={row.id} data-tinted={isTinted}>
              {item.tile}
              <button
                type="button"
                className={styles.add}
                aria-label={addNextLabel}
                onClick={() => onAddNext(row.id)}
              >
                <span>
                  <Plus size={16} strokeWidth={2.75} />
                </span>
              </button>
            </article>
          </li>
        );
      })}
    </ol>
  );
}

/** What was just added may be out of sight once what covers the list is closed. */
function useShowNewItem(listRef: React.RefObject<HTMLOListElement | null>, items: FlowItem[]) {
  const knownIds = useRef(new Set(items.map(({ id }) => id)));

  useEffect(() => {
    const [item, ...others] = items.filter(({ id }) => !knownIds.current.has(id));
    knownIds.current = new Set(items.map(({ id }) => id));
    if (!item || others.length > 0) return;
    listRef.current
      ?.querySelector(`[data-card="${CSS.escape(item.id)}"]`)
      ?.scrollIntoView({ block: 'center' });
  }, [items, listRef]);
}
