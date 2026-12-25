import type { ReactNode } from 'react';
import { navigate, type View } from '../../lib/route.ts';
import { VIEW_OPTIONS } from '../toolbar/views.tsx';
import styles from './TabBar.module.css';

interface TabBarProps {
  view: View;
  /** The button to create a project. */
  children: ReactNode;
}

/** The views, within reach of the thumb. */
export function TabBar({ view, children }: TabBarProps) {
  return (
    <div className={styles.bar}>
      <nav className={styles.views} aria-label="View">
        {VIEW_OPTIONS.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            className={styles.view}
            aria-current={value === view ? 'page' : undefined}
            onClick={() => navigate({ view: value })}
          >
            <Icon size={20} />
            {label}
          </button>
        ))}
      </nav>
      <div className={styles.create}>{children}</div>
    </div>
  );
}
