import { useNodesInitialized, useReactFlow, type Viewport } from '@xyflow/react';
import { useEffect, useRef } from 'react';
import type { Position } from '../../../shared/plan.ts';
import { CARD_WIDTH } from '../../../shared/positions.ts';

export const FIT_OPTIONS = { maxZoom: 1, padding: '7%' } as const;
/** Still readable, in case a click stops the movement halfway. */
const AFAR = { maxZoom: 0.7, padding: '20%' } as const;
export const CAMERA_DURATION_MS = 450;
/** Below this, a new card would be too small to fill in. */
const MIN_EDITING_ZOOM = 0.8;
const APPROACH_ZOOM = 1.4;
const TYPICAL_CARD_HEIGHT = 240;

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
  return null;
}

function useZoomInAtStart(isEnabled: boolean) {
  const { fitView } = useReactFlow();
  const isReady = useNodesInitialized();
  const hasRun = useRef(false);

  useEffect(() => {
    if (!isEnabled || !isReady || hasRun.current) return;
    hasRun.current = true;
    fitView(AFAR).then(() => fitView({ ...FIT_OPTIONS, duration: CAMERA_DURATION_MS }));
  }, [isEnabled, isReady, fitView]);
}

function useShowNewItem(items: PlacedItem[]) {
  const { getZoom, setCenter } = useReactFlow();
  const knownIds = useRef(new Set(items.map(({ id }) => id)));

  useEffect(() => {
    const newItems = items.filter(({ id }) => !knownIds.current.has(id));
    knownIds.current = new Set(items.map(({ id }) => id));
    const [item] = newItems;
    // Several at once come from undoing a deletion: nothing to fill in.
    if (!item || newItems.length > 1) return;
    setCenter(item.position.x + CARD_WIDTH / 2, item.position.y + TYPICAL_CARD_HEIGHT / 2, {
      zoom: Math.max(getZoom(), MIN_EDITING_ZOOM),
      duration: CAMERA_DURATION_MS,
    });
  }, [items, getZoom, setCenter]);
}

function useApproachOpenItem(openItemId: string | null) {
  const { getNode, getViewport, setCenter, setViewport } = useReactFlow();
  const isReady = useNodesInitialized();
  const viewportBefore = useRef<Viewport | null>(null);

  useEffect(() => {
    if (!isReady) return;
    // After the map has first been fitted to the screen, when it opens on a project directly.
    const frame = requestAnimationFrame(() => {
      const node = openItemId ? getNode(openItemId) : undefined;
      if (node) {
        viewportBefore.current ??= getViewport();
        const { width = CARD_WIDTH, height = TYPICAL_CARD_HEIGHT } = node.measured ?? {};
        setCenter(node.position.x + width / 2, node.position.y + height / 2, {
          zoom: viewportBefore.current.zoom * APPROACH_ZOOM,
          duration: CAMERA_DURATION_MS,
        });
      } else if (!openItemId && viewportBefore.current) {
        setViewport(viewportBefore.current, { duration: CAMERA_DURATION_MS });
        viewportBefore.current = null;
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [isReady, openItemId, getNode, getViewport, setCenter, setViewport]);
}
