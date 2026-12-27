import { Search } from 'lucide-react';
import { useState } from 'react';
import { MenuItem } from '../../components/MenuItem.tsx';
import { NO_SUGGESTIONS } from '../../components/TextArea.tsx';
import { useIsPhone } from '../../lib/layout.ts';
import styles from './ChoiceList.module.css';
import { type ChoiceGroup, searchChoices } from './choices.ts';

/** Inside a popover, a long list to pick from, with a search. */
export function ChoiceList({ groups, close }: { groups: ChoiceGroup[]; close: () => void }) {
  const [search, setSearch] = useState('');
  const isPhone = useIsPhone();
  const found = searchChoices(groups, search);

  return (
    <div className={styles.list}>
      <label className={styles.search}>
        <Search size={16} />
        <input
          {...NO_SUGGESTIONS}
          // biome-ignore lint/a11y/noAutofocus: just asked for; on phones, the keyboard would cover the list
          autoFocus={!isPhone}
          aria-label="Search projects and steps"
          placeholder="Search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </label>
      <div className={styles.groups}>
        {found.map((group) => (
          <section key={group.id} className={styles.group} data-color={group.color}>
            <h3 className={styles.title}>{group.title}</h3>
            {group.choices.map(({ key, title, onPick }) => (
              <MenuItem
                key={key}
                onClick={() => {
                  onPick();
                  close();
                }}
              >
                {title}
              </MenuItem>
            ))}
          </section>
        ))}
        {found.length === 0 && <p className={styles.none}>Nothing found.</p>}
      </div>
    </div>
  );
}
