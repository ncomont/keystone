import { type CSSProperties, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import type { Day } from '../../../shared/dates.ts';
import type { PlanForecast } from '../../../shared/forecast.ts';
import type { Plan, Project } from '../../../shared/plan.ts';
import { SegmentedControl } from '../../components/SegmentedControl.tsx';
import { useIsPhone } from '../../lib/layout.ts';
import { formatMonth, formatShortDay } from '../../lib/text.ts';
import { ProjectRows } from './ProjectRows.tsx';
import { mondaysIn, monthsIn, rangeOf, sortByStart } from './scale.ts';
import styles from './Timeline.module.css';

const ZOOMS = [
  { value: 'weeks', label: 'Weeks', dayWidth: 24 },
  { value: 'months', label: 'Months', dayWidth: 8 },
] as const;
type Zoom = (typeof ZOOMS)[number]['value'];

const SPACE_BEFORE_TODAY = 150;
/** Of the width, on small screens. */
const MAX_SHARE_BEFORE_TODAY = 0.2;

interface TimelineProps {
  plan: Plan;
  forecast: PlanForecast;
  projects: Project[];
  today: Day;
}

/** When projects happen, how late they are, and what that delays. */
export function Timeline({ plan, forecast, projects, today }: TimelineProps) {
  const isPhone = useIsPhone();
  const [zoom, setZoom] = useState<Zoom>(isPhone ? 'months' : 'weeks');
  const scrollerRef = useRef<HTMLDivElement>(null);
  const dayWidth = ZOOMS.find(({ value }) => value === zoom)?.dayWidth ?? 24;

  const forecasts = projects.flatMap(({ id }) => forecast.projects.get(id) ?? []);
  const range = rangeOf(forecasts, today);
  const todayX = (today - range.start) * dayWidth;
  const hasBar = ({ id }: Project) => Boolean(forecast.projects.get(id)?.bar);
  const dated = sortByStart(projects.filter(hasBar), forecast.projects);
  const undated = projects.filter((project) => !hasBar(project));

  const showToday = useEffectEvent(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const space = Math.min(SPACE_BEFORE_TODAY, scroller.clientWidth * MAX_SHARE_BEFORE_TODAY);
    scroller.scrollTo({ left: todayX - space });
  });
  // For each scale, but not when dates change: it must not scroll while editing them.
  useLayoutEffect(showToday, [zoom]);

  return (
    <div className={styles.timeline}>
      <div ref={scrollerRef} className={styles.scroller}>
        <div
          className={styles.chart}
          style={
            {
              '--day': `${dayWidth}px`,
              '--days': range.end - range.start,
              '--today': `${todayX}px`,
            } as CSSProperties
          }
        >
          <div className={styles.header}>
            <div className={styles.corner}>
              <SegmentedControl
                label="Scale"
                options={[...ZOOMS]}
                value={zoom}
                onChange={setZoom}
              />
            </div>
            <div className={styles.scale}>
              {monthsIn(range).map(({ start, end }) => (
                <span
                  key={start}
                  className={styles.month}
                  style={{
                    left: (start - range.start) * dayWidth,
                    width: (end - start) * dayWidth,
                  }}
                >
                  <span>{formatMonth(start)}</span>
                </span>
              ))}
              {zoom === 'weeks' &&
                mondaysIn(range).map((monday) => (
                  <span
                    key={monday}
                    className={styles.week}
                    style={{ left: (monday - range.start) * dayWidth }}
                  >
                    {formatShortDay(monday)}
                  </span>
                ))}
              <span className={styles.todayLabel}>Today</span>
            </div>
          </div>
          <div className={styles.todayLine} />
          {dated.map((project) => (
            <ProjectRows
              key={project.id}
              plan={plan}
              forecast={forecast}
              project={project}
              rangeStart={range.start}
            />
          ))}
          {undated.length > 0 && (
            <h2 className={styles.undatedHeading}>
              <span>No dates yet</span>
            </h2>
          )}
          {undated.map((project) => (
            <ProjectRows
              key={project.id}
              plan={plan}
              forecast={forecast}
              project={project}
              rangeStart={range.start}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
