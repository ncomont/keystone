import { useState } from 'react';
import styles from './Field.module.css';

interface ParsedFieldProps<T> {
  label: string;
  value: T | null;
  /** Text to edit for a value. */
  format: (value: T | null) => string;
  /** `null` empties the value, `undefined` rejects the text. */
  parse: (text: string) => T | null | undefined;
  prefix?: string;
  suffix?: string;
  onChange: (value: T | null) => void;
}

/** Saves when leaving the field; text that cannot be read restores the previous value. */
export function ParsedField<T>(props: ParsedFieldProps<T>) {
  const { label, value, format, parse, prefix, suffix, onChange } = props;
  const [draft, setDraft] = useState<string | null>(null);

  function commit() {
    const parsed = draft === null ? undefined : parse(draft);
    if (parsed !== undefined && parsed !== value) onChange(parsed);
    setDraft(null);
  }

  return (
    <label className={`nodrag ${styles.field}`}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>
        {value !== null && prefix}
        <input
          className={styles.input}
          autoComplete="off"
          inputMode="decimal"
          placeholder="–"
          value={draft ?? format(value)}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
        />
        {value !== null && suffix && <span className={styles.suffix}>{suffix}</span>}
      </span>
    </label>
  );
}
