import { usePlanStore } from '../../state/planStore.ts';
import styles from './SaveStatus.module.css';

/** Silent while saving works; only problems are worth attention. */
export function SaveStatus() {
  const saveState = usePlanStore((store) => store.saveState);

  if (saveState === 'retrying') {
    return (
      <p className={styles.problem} role="alert">
        Not saved. Retrying…
      </p>
    );
  }
  if (saveState === 'signedOut') {
    return (
      <p className={styles.problem} role="alert">
        Signed out.
        {/* In another tab, so that what is not saved yet stays here. */}
        <button type="button" onClick={() => window.open('/')}>
          Sign in
        </button>
      </p>
    );
  }
  if (saveState === 'conflict') {
    return (
      <p className={styles.problem} role="alert">
        Changed elsewhere.
        <button type="button" onClick={() => window.location.reload()}>
          Reload
        </button>
      </p>
    );
  }
  return null;
}
