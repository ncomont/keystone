import {
  getNodesBounds,
  getViewportForBounds,
  type Node,
  useNodesInitialized,
  useOptionsStore,
  useReactFlow,
  useReactFlowStoreApi,
  useViewportStore,
  type Viewport,
} from '@xyflow/react';
import { useEffect, useRef } from 'react';
import type { Position } from '../../../shared/plan.ts';
import { CARD_WIDTH } from '../../../shared/positions.ts';
import { MOVE_DURATION_MS } from '../../lib/motion.ts';
import { TYPICAL_CARD_HEIGHT } from './layout.ts';

/** Everything in view, without enlarging the cards. */
export const FIT_OPTIONS = { maxZoom: 1, padding: '7%' } as const;
/** Still readable, in case a click stops the movement halfway. */
const AFAR = { maxZoom: 0.7, padding: '20%' } as const;
/** Below this, a new card would be too small to fill in. */
const MIN_EDITING_ZOOM = 0.8;
const APPROACH_ZOOM = 1.4;

interface PlacedItem {
  id: string;
  position: Position;
}

interface CameraProps {
  items: PlacedItem[];
  /** The card whose inside is open: the camera moves towards it, and back once closed. */
  openItemId: string | null;
  /** Starts from afar, to give the impression of entering the map. */
  zoomInAtStart: boolean;
}

/** Moves the point of view of the map in response to what happens on it. */
export function Camera({ items, openItemId, zoomInAtStart }: CameraProps) {
  useZoomInAtStart(zoomInAtStart);
  useShowNewItem(items);
  useApproachOpenItem(openItemId);
  useFitOnRotation();
  return null;
}

function useZoomInAtStart(isEnabled: boolean) {
  const { fitView } = useReactFlow();
  const isReady = useNodesInitialized();
  const hasRun = useRef(false);

  useEffect(() => {
    if (!isEnabled || !isReady || hasRun.current) return;
    hasRun.current = true;
    fitView(AFAR).then(() => fitView({ ...FIT_OPTIONS, duration: MOVE_DURATION_MS }));
  }, [isEnabled, isReady, fitView]);
}

/** Goes to what was just created, and back if it disappears, as empty cards do when left. */
function useShowNewItem(items: PlacedItem[]) {
  const { getViewport, getZoom, setCenter, setViewport } = useReactFlow();
  const knownIds = useRef(new Set(items.map(({ id }) => id)));
  const visit = useRef<{ id: string; from: Viewport; at: Viewport | null } | null>(null);
  /** Where the camera is going back to, if something else is created meanwhile. */
  const returningTo = useRef<Viewport | null>(null);

  useEffect(() => {
    const ids = new Set(items.map(({ id }) => id));
    const newItems = items.filter(({ id }) => !knownIds.current.has(id));
    knownIds.current = ids;

    const last = visit.current;
    if (last && !ids.has(last.id)) {
      visit.current = null;
      // Someone who moved the map meanwhile is looking at something else.
      if (!last.at || isSameView(last.at, getViewport())) {
        returningTo.current = last.from;
        setViewport(last.from, { duration: MOVE_DURATION_MS }).then(() => {
          returningTo.current = null;
        });
      }
    }

    const [item] = newItems;
    // Several at once come from undoing a deletion: nothing to fill in.
    if (!item || newItems.length > 1) return;
    const current = { id: item.id, from: returningTo.current ?? getViewport(), at: null };
    visit.current = current;
    setCenter(item.position.x + CARD_WIDTH / 2, item.position.y + TYPICAL_CARD_HEIGHT / 2, {
      zoom: Math.max(getZoom(), MIN_EDITING_ZOOM),
      duration: MOVE_DURATION_MS,
    }).then(() => {
      if (visit.current === current) visit.current = { ...current, at: getViewport() };
    });
  }, [items, getViewport, getZoom, setCenter, setViewport]);
}

function isSameView(a: Viewport, b: Viewport): boolean {
  return Math.hypot(a.x - b.x, a.y - b.y) < 1 && Math.abs(a.zoom - b.zoom) < 0.01;
}

function useApproachOpenItem(openItemId: string | null) {
  const { getNode, getViewport, setCenter, setViewport } = useReactFlow();
  const areCardsMeasured = useNodesInitialized();
  // When the map opens on a project directly, it is first fitted to the screen.
  const isFitted = useOptionsStore((store) => !store.fitViewQueued);
  const isReady = areCardsMeasured && isFitted;
  const viewportBefore = useRef<Viewport | null>(null);

  useEffect(() => {
    if (!isReady) return;
    const node = openItemId ? getNode(openItemId) : undefined;
    if (node) {
      viewportBefore.current ??= getViewport();
      const { width = CARD_WIDTH, height = TYPICAL_CARD_HEIGHT } = node.measured ?? {};
      setCenter(node.position.x + width / 2, node.position.y + height / 2, {
        zoom: viewportBefore.current.zoom * APPROACH_ZOOM,
        duration: MOVE_DURATION_MS,
      });
    } else if (!openItemId && viewportBefore.current) {
      setViewport(viewportBefore.current, { duration: MOVE_DURATION_MS });
      viewportBefore.current = null;
    }
  }, [isReady, openItemId, getNode, getViewport, setCenter, setViewport]);
}

/** Turning a tablet would otherwise leave part of the cards out of the screen. */
function useFitOnRotation() {
  const { fitView } = useReactFlow();
  const isPortrait = useViewportStore(({ width, height }) =>
    width === 0 || height === 0 ? null : height > width,
  );
  const wasPortrait = useRef(isPortrait);

  useEffect(() => {
    const hasTurned = wasPortrait.current !== null && wasPortrait.current !== isPortrait;
    wasPortrait.current = isPortrait;
    if (hasTurned) fitView({ ...FIT_OPTIONS, duration: MOVE_DURATION_MS });
  }, [isPortrait, fitView]);
}

/** Read when needed: nothing is drawn again when the size changes. */
export function useMapSize(): () => { width: number; height: number } {
  const { viewportStore } = useReactFlowStoreApi();

  return () => {
    const { width, height } = viewportStore.getState();
    return { width, height };
  };
}

/** Shows all of these cards, even if the map does not have them at that place yet. */
export function useShowCards(): (cards: Node[]) => void {
  const { setViewport } = useReactFlow();
  const { optionsStore } = useReactFlowStoreApi();
  const getMapSize = useMapSize();

  return (cards) => {
    const { width, height } = getMapSize();
    const { minZoom } = optionsStore.getState();
    const { maxZoom, padding } = FIT_OPTIONS;
    const bounds = getNodesBounds(cards);
    setViewport(getViewportForBounds(bounds, width, height, minZoom, maxZoom, padding), {
      duration: MOVE_DURATION_MS,
    });
  };
}
