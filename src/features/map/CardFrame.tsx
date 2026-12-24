import { Handle, type Node, type NodeProps, Position } from '@xyflow/react';
import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import type { PlaceColor } from '../../../shared/plan.ts';
import styles from './CardFrame.module.css';

export type CardNode = Node<
  { card: ReactNode; color: PlaceColor; addNextLabel: string; onAddNext: () => void },
  'card'
>;

/** Outline of a card, with its link points: clicking "+" adds what follows, dragging it links. */
export function CardFrame({ data: { card, color, addNextLabel, onAddNext } }: NodeProps<CardNode>) {
  return (
    <article className={styles.card} data-color={color}>
      <Handle type="target" position={Position.Left} className={styles.target} />
      {card}
      <Handle type="source" position={Position.Right} className={styles.source}>
        <button
          type="button"
          className={styles.add}
          title={addNextLabel}
          aria-label={addNextLabel}
          onClick={onAddNext}
        >
          <Plus size={16} strokeWidth={2.75} />
        </button>
      </Handle>
    </article>
  );
}
