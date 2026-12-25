import styles from './Rails.module.css';
import type { FlowRow } from './rails.ts';

const LANE_WIDTH = 16;
/** Beyond this, lanes get closer to each other rather than taking the room of the cards. */
const MAX_WIDTH = 72;
/** From the top of the row to the dot, level with the first line of the card. */
const DOT_Y = 27;
/** How far below the dot a rail reaches its lane. */
const CURVE = 26;
const DOT_RADIUS = 5.5;
const HEAD_SIZE = 4;

/** The links of a row, joining those of the rows above and below. */
export function Rails({ row, laneCount }: { row: FlowRow; laneCount: number }) {
  const spacing = Math.min(LANE_WIDTH, MAX_WIDTH / laneCount);
  const width = spacing * laneCount;
  const xOf = (lane: number) => spacing * (lane + 0.5);
  const x = xOf(row.lane);
  const top = DOT_Y - DOT_RADIUS - 4;
  const bottom = DOT_Y + CURVE;
  const below = new Map([...row.passing, ...row.leaving].map((rail) => [rail.lane, rail]));

  return (
    <div className={styles.rails} style={{ width }} aria-hidden="true">
      <svg width={width} height={bottom} className={styles.junction}>
        <title>Links</title>
        {row.passing.map(({ lane, isPartial }) => (
          <path key={lane} data-partial={isPartial} d={`M${xOf(lane)},0 V${bottom}`} />
        ))}
        {row.arriving.map(({ lane, isPartial }) => (
          <path key={lane} data-partial={isPartial} d={bend(xOf(lane), 0, x, top)} />
        ))}
        {row.leaving.map(({ lane, isPartial }) => (
          <path key={lane} data-partial={isPartial} d={bend(x, DOT_Y, xOf(lane), bottom)} />
        ))}
        {row.arriving.length > 0 && (
          <path
            d={`M${x - HEAD_SIZE},${top - HEAD_SIZE} L${x},${top} l${HEAD_SIZE},-${HEAD_SIZE}`}
          />
        )}
        <circle cx={x} cy={DOT_Y} r={DOT_RADIUS} />
      </svg>
      {[...below.values()].map(({ lane, isPartial }) => (
        <span
          key={lane}
          className={styles.line}
          data-partial={isPartial}
          style={{ left: xOf(lane), top: bottom }}
        />
      ))}
    </div>
  );
}

/** Leaves and arrives vertically. */
function bend(fromX: number, fromY: number, toX: number, toY: number): string {
  if (fromX === toX) return `M${fromX},${fromY} V${toY}`;
  const middle = (fromY + toY) / 2;
  return `M${fromX},${fromY} C${fromX},${middle} ${toX},${middle} ${toX},${toY}`;
}
