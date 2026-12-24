import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './MenuItem.module.css';

interface MenuItemProps {
  icon?: ReactNode;
  children: ReactNode;
  /** Shows a check mark; leave out when the menu is not a choice. */
  isSelected?: boolean;
  isDestructive?: boolean;
  isDisabled?: boolean;
  onClick: () => void;
}

export function MenuItem(props: MenuItemProps) {
  const { icon, children, isSelected, isDestructive, isDisabled, onClick } = props;
  return (
    <button
      type="button"
      className={styles.item}
      data-destructive={isDestructive}
      aria-pressed={isSelected}
      disabled={isDisabled}
      onClick={onClick}
    >
      {icon}
      <span className={styles.text}>{children}</span>
      {isSelected && <Check size={16} />}
    </button>
  );
}

export function MenuHeading({ children }: { children: ReactNode }) {
  return <p className={styles.heading}>{children}</p>;
}
