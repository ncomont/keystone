import type { ReactNode } from 'react';
import styles from './EmptyMessage.module.css';

interface EmptyMessageProps {
  title: string;
  text: string;
  /** What to do about it. */
  children?: ReactNode;
}

/** Takes the place of what there is nothing of yet, in the middle of the room it is given. */
export function EmptyMessage({ title, text, children }: EmptyMessageProps) {
  return (
    <div className={styles.message}>
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      {children}
    </div>
  );
}
