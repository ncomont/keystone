import type { ReactNode } from 'react';
import { SegmentedControl } from '../../components/SegmentedControl.tsx';
import { navigate, type View } from '../../lib/route.ts';
import { AboutButton } from './AboutButton.tsx';
import { SaveStatus } from './SaveStatus.tsx';
import styles from './Toolbar.module.css';
import { VIEW_OPTIONS } from './views.tsx';

interface ToolbarProps {
  view: View;
  /** What goes at the end. */
  children: ReactNode;
}

export function Toolbar({ view, children }: ToolbarProps) {
  return (
    <header className={styles.toolbar}>
      <div className={styles.start}>
        <div className={styles.brand}>
          <h1>Keystone</h1>
          <AboutButton />
        </div>
        <SaveStatus />
      </div>
      <SegmentedControl
        label="View"
        options={VIEW_OPTIONS.map(({ icon: Icon, ...option }) => ({
          ...option,
          icon: <Icon size={16} />,
        }))}
        value={view}
        onChange={(view) => navigate({ view, projectId: null })}
      />
      <div className={styles.end}>{children}</div>
    </header>
  );
}
