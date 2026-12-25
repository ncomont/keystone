import { BaseEdge, type Edge, EdgeLabelRenderer, type EdgeProps } from '@xyflow/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { drawArrow } from './arrow.ts';
import styles from './LinkEdge.module.css';

export type LinkEdgeType = Edge<{ isTouched?: boolean; onRemove?: () => void }, 'link'>;

/** An arrow with a button to remove it, or a dashed one when it cannot be removed here. */
export function LinkEdge({ data, sourceX, sourceY, targetX, targetY }: EdgeProps<LinkEdgeType>) {
  const [isHovered, setIsHovered] = useState(false);
  const { line, head, middle } = drawArrow({ x: sourceX, y: sourceY }, { x: targetX, y: targetY });
  const onRemove = data?.onRemove;

  if (!onRemove) {
    return (
      <>
        <BaseEdge path={line} className={styles.partial} />
        <path d={head} className={styles.head} />
      </>
    );
  }
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: only reveals the button, which can also be reached with the keyboard
    <g onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
      <BaseEdge path={line} className={styles.link} interactionWidth={36} />
      <path d={head} className={styles.head} />
      <EdgeLabelRenderer>
        <button
          type="button"
          className={`nodrag nopan ${styles.remove}`}
          style={{ translate: `calc(${middle.x}px - 50%) calc(${middle.y}px - 50%)` }}
          data-visible={isHovered || data.isTouched}
          title="Remove link"
          aria-label="Remove link"
          onClick={onRemove}
        >
          <Trash2 size={15} />
        </button>
      </EdgeLabelRenderer>
    </g>
  );
}
