import { Handle, type Node, type NodeProps, Position } from '@xyflow/react';
import { Plus } from 'lucide-react';
import { createContext, type ReactNode, useContext } from 'react';
import type { PlaceColor } from '../../../shared/plan.ts';
import { CARD_WIDTH } from '../../../shared/positions.ts';
import styles from './CardFrame.module.css';

export type CardNode = Node<{ card: ReactNode; color: PlaceColor }, 'card'>;

interface CardActions {
  addNextLabel: string;
  onAddNext: (id: string) => void;
  /** Turning to a card, to fill it in. */
  onTurnTo: (id: string) => void;
}

/** What the map does for all its cards: React Flow only gives each one its own data. */
export const CardActionsContext = createContext<CardActions | null>(null);

/** Outline of a card, with its link points: clicking "+" adds what follows, dragging it links. */
export function CardFrame({ id, data: { card, color } }: NodeProps<CardNode>) {
  const actions = useContext(CardActionsContext);
  if (!actions) return null;
  const { addNextLabel, onAddNext, onTurnTo } = actions;

  return (
    <article
      className={styles.card}
      style={{ width: CARD_WIDTH }}
      data-color={color}
      onFocus={() => onTurnTo(id)}
    >
      <Handle type="target" position={Position.Left} className={styles.target} />
      {card}
      <Handle type="source" position={Position.Right} className={styles.source}>
        <button
          type="button"
          className={styles.add}
          title={addNextLabel}
          aria-label={addNextLabel}
          onClick={() => onAddNext(id)}
        >
          <Plus size={14} strokeWidth={2.75} />
        </button>
      </Handle>
    </article>
  );
}
