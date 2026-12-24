import { TriangleAlert } from 'lucide-react';
import type { Forecast } from '../../shared/forecast.ts';
import { describeDelay } from '../lib/text.ts';
import styles from './DelayNote.module.css';

/** How late something is and why; nothing when it is on time. */
export function DelayNote({ forecast }: { forecast: Forecast | undefined }) {
  const text = forecast && describeDelay(forecast);
  if (!text) return null;
  return (
    <p className={styles.note}>
      <TriangleAlert size={14} strokeWidth={2.4} />
      {text}
    </p>
  );
}
