import { Ellipsis, Plus, Unlink } from 'lucide-react';
import type { ReactNode } from 'react';
import buttonStyles from '../../components/Button.module.css';
import { MenuItem } from '../../components/MenuItem.tsx';
import { Popover } from '../../components/Popover.tsx';
import { ChoiceList } from './ChoiceList.tsx';
import type { ChoiceGroup } from './choices.ts';
import styles from './LinkField.module.css';

export interface LinkedItem {
  key: string;
  title: string;
  /** Where it is, when that is not obvious. */
  detail?: string;
  onOpen: () => void;
  onRemove: () => void;
}

interface LinkFieldProps {
  icon: ReactNode;
  label: string;
  items: LinkedItem[];
  /** What can be added without creating a deadlock. */
  groups: ChoiceGroup[];
  /** Links are only shown otherwise. */
  isEditing: boolean;
}

/** What comes before or after something, as a list: for phones, where links are not drawn. */
export function LinkField(props: LinkFieldProps) {
  const { icon, label, items, groups, isEditing } = props;
  const canAdd = isEditing && groups.length > 0;
  if (items.length === 0 && !canAdd) return null;

  return (
    <section className={styles.field} aria-label={label}>
      <div className={styles.header}>
        {icon}
        <h3 className={styles.label}>{label}</h3>
        {canAdd && (
          <Popover
            triggerClassName={`${buttonStyles.icon} ${styles.add}`}
            trigger={<Plus size={17} strokeWidth={2.4} />}
            label={`${label}: add`}
            align="end"
          >
            {(close) => <ChoiceList groups={groups} close={close} />}
          </Popover>
        )}
      </div>
      {items.length > 0 && (
        <ul>
          {items.map(({ key, title, detail, onOpen, onRemove }) => (
            <li key={key} className={styles.item}>
              <button type="button" className={styles.open} onClick={onOpen}>
                {title}
                {detail && <span className={styles.detail}>{detail}</span>}
              </button>
              {isEditing && (
                <Popover
                  triggerClassName={`${buttonStyles.icon} ${styles.more}`}
                  trigger={<Ellipsis size={18} />}
                  label={`Link with ${title}`}
                  align="end"
                >
                  {() => (
                    <MenuItem icon={<Unlink size={16} />} isDestructive onClick={onRemove}>
                      Remove this link
                    </MenuItem>
                  )}
                </Popover>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
