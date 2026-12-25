import { Ellipsis, Plus, Unlink } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import buttonStyles from '../../components/Button.module.css';
import { MenuHeading, MenuItem } from '../../components/MenuItem.tsx';
import { Popover } from '../../components/Popover.tsx';
import styles from './LinkField.module.css';

interface Choice {
  id: string;
  title: string;
}

export interface LinkedItem extends Choice {
  /** Where it is, when that is not obvious. */
  detail?: string;
}

export interface ChoiceGroup {
  id: string;
  title: string;
  choices: Choice[];
}

interface LinkFieldProps {
  icon: ReactNode;
  label: string;
  items: LinkedItem[];
  onOpen: (id: string) => void;
  /** Absent when links are only shown. */
  editing?: LinkEditing;
}

interface LinkEditing {
  /** What can be added without creating a deadlock. */
  groups: ChoiceGroup[];
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
}

/** What comes before or after something, as a list: for phones, where links are not drawn. */
export function LinkField(props: LinkFieldProps) {
  const { icon, label, items, onOpen, editing } = props;
  const canAdd = editing !== undefined && editing.groups.length > 0;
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
            {(close) => (
              <Choices
                groups={editing.groups}
                onPick={(id) => {
                  editing.onAdd(id);
                  close();
                }}
              />
            )}
          </Popover>
        )}
      </div>
      {items.length > 0 && (
        <ul>
          {items.map(({ id, title, detail }) => (
            <li key={id} className={styles.item}>
              <button type="button" className={styles.open} onClick={() => onOpen(id)}>
                {title}
                {detail && <span className={styles.detail}>{detail}</span>}
              </button>
              {editing && (
                <Popover
                  triggerClassName={`${buttonStyles.icon} ${styles.more}`}
                  trigger={<Ellipsis size={18} />}
                  label={`Link with ${title}`}
                  align="end"
                >
                  {() => (
                    <MenuItem
                      icon={<Unlink size={16} />}
                      isDestructive
                      onClick={() => editing.onRemove(id)}
                    >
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

/** Starts with the first group, the closest one; the others are one tap away. */
function Choices({ groups, onPick }: { groups: ChoiceGroup[]; onPick: (id: string) => void }) {
  const [showsAll, setShowsAll] = useState(groups.length === 1);
  const visible = showsAll ? groups : groups.slice(0, 1);
  return (
    <>
      {visible.map((group) => (
        <section key={group.id}>
          <MenuHeading>{group.title}</MenuHeading>
          {group.choices.map(({ id, title }) => (
            <MenuItem key={id} onClick={() => onPick(id)}>
              {title}
            </MenuItem>
          ))}
        </section>
      ))}
      {!showsAll && <MenuItem onClick={() => setShowsAll(true)}>Other projects…</MenuItem>}
    </>
  );
}
