import { formatDate } from '../lib/text.ts';
import { Calendar } from './Calendar.tsx';
import styles from './Field.module.css';
import { Popover } from './Popover.tsx';

interface DateFieldProps {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
}

export function DateField({ label, value, onChange }: DateFieldProps) {
  return (
    <Popover
      triggerClassName={styles.field}
      trigger={
        <>
          <span className={styles.label}>{label}</span>
          <span className={`${styles.value} ${value ? '' : styles.empty}`}>
            {value ? formatDate(value) : 'Set date'}
          </span>
        </>
      }
    >
      {(close) => (
        <Calendar
          value={value}
          onSelect={(date) => {
            onChange(date);
            close();
          }}
        />
      )}
    </Popover>
  );
}
