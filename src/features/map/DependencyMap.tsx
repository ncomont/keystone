import {
  Background,
  BackgroundVariant,
  Controls,
  Panel,
  ReactFlow,
  useNodesState,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Workflow } from 'lucide-react';
import { type ReactNode, useEffect } from 'react';
import type { Link, PlaceColor, Position } from '../../../shared/plan.ts';
import { CARD_WIDTH } from '../../../shared/positions.ts';
import { Button } from '../../components/Button.tsx';
import { CAMERA_DURATION_MS, Camera, FIT_OPTIONS } from './Camera.tsx';
import { CardFrame, type CardNode } from './CardFrame.tsx';
import styles from './DependencyMap.module.css';
import { LinkEdge, type LinkEdgeType } from './LinkEdge.tsx';
import { arrange } from './layout.ts';

const NODE_TYPES = { card: CardFrame };
const EDGE_TYPES = { link: LinkEdge };
const NO_LINKS: Link[] = [];
/** Used until the real height is measured. */
const TYPICAL_CARD_HEIGHT = 240;

export interface MapItem {
  id: string;
  position: Position;
  color: PlaceColor;
  card: ReactNode;
}

interface DependencyMapProps {
  items: MapItem[];
  /** Links with items that are not shown are ignored. */
  links: Link[];
  /** Shown as dashed arrows, for information only. */
  partialLinks?: Link[];
  canLink: (blockerId: string, blockedId: string) => boolean;
  addNextLabel: string;
  /** Shown while there is nothing on the map. */
  emptyMessage: ReactNode;
  openItemId?: string | null;
  zoomInAtStart?: boolean;
  onAddNext: (previousId: string) => void;
  onMove: (positions: Map<string, Position>) => void;
  onLink: (blockerId: string, blockedId: string) => void;
  onUnlink: (blockerId: string, blockedId: string) => void;
  /** Clicking a card outside of its fields. */
  onOpen?: (itemId: string) => void;
}

/** Items as cards, links as arrows from the blocker to the blocked item. */
export function DependencyMap(props: DependencyMapProps) {
  const { items, links, partialLinks = NO_LINKS, addNextLabel, emptyMessage } = props;
  const { openItemId = null, zoomInAtStart = false } = props;
  const { canLink, onAddNext, onMove, onLink, onUnlink, onOpen } = props;
  // React Flow moves cards locally while dragging; the plan is only updated on drop.
  const [nodes, setNodes, onNodesChange] = useNodesState<CardNode>([]);
  const visibleLinks = linksBetween(items, links);
  const visiblePartialLinks = linksBetween(items, partialLinks);

  // `onAddNext` is new on every render, but always does the same for given items.
  useEffect(() => {
    setNodes((previous) => {
      const previousById = new Map(previous.map((node) => [node.id, node]));
      return items.map(({ id, position, color, card }) => ({
        ...previousById.get(id),
        id,
        type: 'card',
        position,
        initialWidth: CARD_WIDTH,
        initialHeight: TYPICAL_CARD_HEIGHT,
        data: { card, color, addNextLabel, onAddNext: () => onAddNext(id) },
      }));
    });
  }, [items, addNextLabel, setNodes]);

  function handleArrange() {
    const boxes = nodes.map(({ id, position, measured }) => ({
      id,
      position,
      width: measured?.width ?? CARD_WIDTH,
      height: measured?.height ?? TYPICAL_CARD_HEIGHT,
    }));
    onMove(arrange(boxes, [...visibleLinks, ...visiblePartialLinks]));
  }

  return (
    <ReactFlow
      nodes={nodes}
      edges={[
        ...visibleLinks.map((link) => toEdge(link, onUnlink)),
        ...visiblePartialLinks.map(toPartialEdge),
      ]}
      nodeTypes={NODE_TYPES}
      edgeTypes={EDGE_TYPES}
      onNodesChange={onNodesChange}
      onNodeClick={(event, node) => {
        if (onOpen && !isOnControl(event.target)) onOpen(node.id);
      }}
      onNodeDragStop={(_event, _node, dragged) =>
        onMove(new Map(dragged.map(({ id, position }) => [id, position])))
      }
      isValidConnection={({ source, target }) => canLink(source, target)}
      onConnect={({ source, target }) => onLink(source, target)}
      connectOnClick={false}
      deleteKeyCode={null}
      nodesFocusable={false}
      edgesFocusable={false}
      zoomOnDoubleClick={false}
      attributionPosition="bottom-center"
      minZoom={0.2}
      fitView={!zoomInAtStart}
      fitViewOptions={FIT_OPTIONS}
    >
      <Background variant={BackgroundVariant.Dots} gap={24} size={1.6} className={styles.dots} />
      <Controls showInteractive={false} className={styles.controls} />
      <Camera items={items} openItemId={openItemId} zoomInAtStart={zoomInAtStart} />
      {items.length > 1 && (
        <Panel position="bottom-right">
          <ArrangeButton onArrange={handleArrange} />
        </Panel>
      )}
      {items.length === 0 && <div className={styles.empty}>{emptyMessage}</div>}
    </ReactFlow>
  );
}

function ArrangeButton({ onArrange }: { onArrange: () => void }) {
  const { fitView } = useReactFlow();

  function handleClick() {
    onArrange();
    // Wait for the cards to be at their new place.
    requestAnimationFrame(() => fitView({ ...FIT_OPTIONS, duration: CAMERA_DURATION_MS }));
  }

  return (
    <Button onClick={handleClick}>
      <Workflow size={16} />
      Tidy up
    </Button>
  );
}

function isOnControl(target: EventTarget): boolean {
  return target instanceof Element && target.closest('button, input, textarea, [popover]') !== null;
}

function linksBetween(items: MapItem[], links: Link[]): Link[] {
  const ids = new Set(items.map(({ id }) => id));
  return links.filter((l) => ids.has(l.blockerId) && ids.has(l.blockedId));
}

function toEdge(
  { blockerId, blockedId }: Link,
  onUnlink: DependencyMapProps['onUnlink'],
): LinkEdgeType {
  return {
    id: `${blockerId}>${blockedId}`,
    type: 'link',
    source: blockerId,
    target: blockedId,
    data: { onRemove: () => onUnlink(blockerId, blockedId) },
  };
}

function toPartialEdge({ blockerId, blockedId }: Link): LinkEdgeType {
  return {
    id: `partial:${blockerId}>${blockedId}`,
    type: 'link',
    source: blockerId,
    target: blockedId,
    data: {},
  };
}
