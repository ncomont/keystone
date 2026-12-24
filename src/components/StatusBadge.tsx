import { Circle, CircleCheck, CircleDotDashed, Lock, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { WorkStatus } from '../../shared/status.ts';
import { WORK_STATUS_LABELS } from '../lib/text.ts';
import styles from './StatusBadge.module.css';

const ICONS: Record<WorkStatus, LucideIcon> = {
  blocked: Lock,
  ready: Circle,
  in_progress: CircleDotDashed,
  done: CircleCheck,
};

export function StatusIcon({ status }: { status: WorkStatus }) {
  const Icon = ICONS[status];
  return <Icon size={14} strokeWidth={2.5} color={`var(--${status})`} />;
}

/** `children` comes after the label, e.g. an arrow when the badge opens a menu. */
export function StatusBadge({ status, children }: { status: WorkStatus; children?: ReactNode }) {
  return (
    <span className={styles.badge} data-status={status}>
      <StatusIcon status={status} />
      {WORK_STATUS_LABELS[status]}
      {children}
    </span>
  );
}
