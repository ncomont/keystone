import {
  Background,
  BackgroundVariant,
  Controls,
  Panel,
  ReactFlow,
  useNodesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { LayoutDashboard, Workflow } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import type { Link, PlaceColor, Position } from '../../../shared/plan.ts';
import { CARD_WIDTH } from '../../../shared/positions.ts';
import { Button } from '../../components/Button.tsx';
import { Camera, FIT_OPTIONS, useMapSize, useShowCards } from './Camera.tsx';
import { CardActionsContext, CardFrame, type CardNode } from './CardFrame.tsx';
import styles from './DependencyMap.module.css';
import { arrangeToFillScreen } from './fillScreen.ts';
import { LinkEdge, type LinkEdgeType } from './LinkEdge.tsx';
import { arrangeInOrder, type Box, TYPICAL_CARD_HEIGHT } from './layout.ts';

const NODE_TYPES = { card: CardFrame };
const EDGE_TYPES = { link: LinkEdge };
const NO_LINKS: Link[] = [];

export interface MapItem {
  id: string;
  position: Position;
  color: PlaceColor;
  card: ReactNode;
}

/** Gives cards a new place. */
type Arrangement = (boxes: Box[], links: Link[]) => Box[];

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
  /** Turning to one of the cards, or to none of them. */
  onTurnTo: (itemId: string | null) => void;
  /** Clicking a card outside of its fields. */
  onOpen?: (itemId: string) => void;
}

/** Items as cards, links as arrows from the blocker to the blocked item. */
export function DependencyMap(props: DependencyMapProps) {
  const { items, links, partialLinks = NO_LINKS, addNextLabel, emptyMessage } = props;
  const { openItemId = null, zoomInAtStart = false } = props;
  const { canLink, onAddNext, onMove, onLink, onUnlink, onTurnTo, onOpen } = props;
  // React Flow moves cards locally while dragging; the plan is only updated on drop.
  const [nodes, setNodes, onNodesChange] = useNodesState<CardNode>([]);
  // Touching a link stands for hovering it.
  const [touchedLinkId, setTouchedLinkId] = useState<string | null>(null);
  const visibleLinks = linksBetween(items, links);
  const visiblePartialLinks = linksBetween(items, partialLinks);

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
        data: { card, color },
      }));
    });
  }, [items, setNodes]);

  function handleArrange(arrange: Arrangement): CardNode[] {
    const boxes = nodes.map(({ id, position, measured }) => ({
      id,
      position,
      width: measured?.width ?? CARD_WIDTH,
      height: measured?.height ?? TYPICAL_CARD_HEIGHT,
    }));
    const arranged = arrange(boxes, [...visibleLinks, ...visiblePartialLinks]);
    const positions = new Map(arranged.map(({ id, position }) => [id, position]));
    onMove(positions);
    return nodes.map((node) => ({ ...node, position: positions.get(node.id) ?? node.position }));
  }

  return (
    <CardActionsContext value={{ addNextLabel, onAddNext, onTurnTo }}>
      <ReactFlow
        nodes={nodes}
        edges={[
          ...visibleLinks.map((link) => toEdge(link, touchedLinkId, onUnlink)),
          ...visiblePartialLinks.map(toPartialEdge),
        ]}
        nodeTypes={NODE_TYPES}
        edgeTypes={EDGE_TYPES}
        onNodesChange={onNodesChange}
        onEdgeClick={(_event, edge) => setTouchedLinkId(edge.id)}
        onPaneClick={() => {
          setTouchedLinkId(null);
          onTurnTo(null);
        }}
        onNodeClick={(event, node) => {
          setTouchedLinkId(null);
          onTurnTo(node.id);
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
        // Allowed by its MIT license.
        proOptions={{ hideAttribution: true }}
        minZoom={0.2}
        fitView={!zoomInAtStart}
        fitViewOptions={FIT_OPTIONS}
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1.6} className={styles.dots} />
        <Controls showInteractive={false} className={styles.controls} />
        <Camera items={items} openItemId={openItemId} zoomInAtStart={zoomInAtStart} />
        {items.length > 1 && (
          <Panel position="bottom-right" className={styles.arrange}>
            <ArrangeButtons onArrange={handleArrange} />
          </Panel>
        )}
        {items.length === 0 && <div className={styles.empty}>{emptyMessage}</div>}
      </ReactFlow>
    </CardActionsContext>
  );
}

/** `onArrange` returns the cards at their new place. */
function ArrangeButtons({ onArrange }: { onArrange: (arrange: Arrangement) => CardNode[] }) {
  const showCards = useShowCards();
  const getMapSize = useMapSize();

  return (
    <>
      <Button
        onClick={() =>
          showCards(onArrange((boxes, links) => arrangeToFillScreen(boxes, links, getMapSize())))
        }
      >
        <LayoutDashboard size={16} />
        Fill the screen
      </Button>
      <Button onClick={() => showCards(onArrange(arrangeInOrder))}>
        <Workflow size={16} />
        Tidy up
      </Button>
    </>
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
  touchedLinkId: string | null,
  onUnlink: DependencyMapProps['onUnlink'],
): LinkEdgeType {
  const id = `${blockerId}>${blockedId}`;
  return {
    id,
    type: 'link',
    source: blockerId,
    target: blockedId,
    data: { isTouched: id === touchedLinkId, onRemove: () => onUnlink(blockerId, blockedId) },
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
