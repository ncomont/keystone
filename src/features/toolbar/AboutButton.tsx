import { Info } from 'lucide-react';
import buttonStyles from '../../components/Button.module.css';
import { Popover } from '../../components/Popover.tsx';
import styles from './AboutButton.module.css';

/** The libraries that reach the browser or the server, not the tools used to build. */
const CREDITS = [
  { title: 'React Flow', role: 'the map', license: 'MIT', url: 'https://reactflow.dev' },
  { title: 'React', role: 'the interface', license: 'MIT', url: 'https://react.dev' },
  { title: 'Dagre', role: 'tidying up', license: 'MIT', url: 'https://github.com/dagrejs/dagre' },
  { title: 'Lucide', role: 'the icons', license: 'ISC', url: 'https://lucide.dev' },
  {
    title: 'Instrument Sans',
    role: 'the font',
    license: 'OFL',
    url: 'https://fontsource.org/fonts/instrument-sans',
  },
  { title: 'Zustand', role: 'the state', license: 'MIT', url: 'https://zustand.docs.pmnd.rs' },
  { title: 'Zod', role: 'checking data', license: 'MIT', url: 'https://zod.dev' },
  { title: 'jose', role: 'signing in', license: 'MIT', url: 'https://github.com/panva/jose' },
];

/** What the app is, and thanks to those whose work it is built on. */
export function AboutButton() {
  return (
    <Popover
      triggerClassName={`${buttonStyles.icon} ${styles.trigger}`}
      trigger={<Info size={16} />}
      label="About Keystone"
    >
      {() => (
        <div className={styles.about}>
          <h2>Keystone</h2>
          <p>
            Plan the works on a house and its land: what comes first, what it costs, what is late.
          </p>
          <h3>With thanks to</h3>
          <ul>
            {CREDITS.map(({ title, role, license, url }) => (
              <li key={title}>
                <a href={url} target="_blank" rel="noreferrer">
                  <strong>{title}</strong>
                  <span>{role}</span>
                  <small>{license}</small>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Popover>
  );
}
