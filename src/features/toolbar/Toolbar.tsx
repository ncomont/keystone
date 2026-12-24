import { CalendarRange, ListTodo, Waypoints } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Budget } from '../../../shared/budget.ts';
import { SegmentedControl } from '../../components/SegmentedControl.tsx';
import { formatEuros } from '../../lib/money.ts';
import { navigate, type View } from '../../lib/route.ts';
import { countOf } from '../../lib/text.ts';
import { SaveStatus } from './SaveStatus.tsx';
import styles from './Toolbar.module.css';

const VIEW_OPTIONS = [
  { value: 'map' as const, label: 'Map', icon: <Waypoints size={16} /> },
  { value: 'timeline' as const, label: 'Timeline', icon: <CalendarRange size={16} /> },
  { value: 'todo' as const, label: 'To do', icon: <ListTodo size={16} /> },
];

interface ToolbarProps {
  view: View;
  budget: Budget;
  /** The button to create a project. */
  children: ReactNode;
}

export function Toolbar({ view, budget, children }: ToolbarProps) {
  return (
    <header className={styles.toolbar}>
      <div className={styles.start}>
        <h1 className={styles.brand}>Keystone</h1>
        <SaveStatus />
      </div>
      <SegmentedControl
        label="View"
        options={VIEW_OPTIONS}
        value={view}
        onChange={(view) => navigate({ view, projectId: null })}
      />
      <div className={styles.end}>
        <p className={styles.budget}>
          <strong>{formatEuros(budget.forecastCents)}</strong> planned
          <span className={styles.detail}>
            {formatEuros(budget.paidCents)} paid
            {budget.unpricedSteps > 0 &&
              `, ${countOf(budget.unpricedSteps, 'step')} without a price`}
          </span>
        </p>
        {children}
      </div>
    </header>
  );
}
