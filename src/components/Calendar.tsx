import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { firstOfMonth, fromDay, toDay, weekday } from '../../shared/dates.ts';
import { formatDay, formatMonth } from '../lib/text.ts';
import { useToday } from '../lib/useToday.ts';
import { IconButton } from './Button.tsx';
import styles from './Calendar.module.css';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
/** Enough for any month, so the calendar never changes height. */
const VISIBLE_DAYS = 6 * 7;

interface CalendarProps {
  value: string | null;
  onSelect: (date: string | null) => void;
}

export function Calendar({ value, onSelect }: CalendarProps) {
  const today = useToday();
  const selected = value === null ? null : toDay(value);
  const [month, setMonth] = useState(firstOfMonth(selected ?? today));
  const nextMonth = firstOfMonth(month, 1);
  const firstVisible = month - weekday(month);
  const days = Array.from({ length: VISIBLE_DAYS }, (_, index) => firstVisible + index);

  return (
    <div className={styles.calendar}>
      <div className={styles.header}>
        <strong>{formatMonth(month)}</strong>
        <IconButton label="Previous month" onClick={() => setMonth(firstOfMonth(month, -1))}>
          <ChevronLeft size={18} />
        </IconButton>
        <IconButton label="Next month" onClick={() => setMonth(nextMonth)}>
          <ChevronRight size={18} />
        </IconButton>
      </div>
      <div className={styles.grid}>
        {WEEKDAYS.map((name) => (
          <span key={name} className={styles.weekday}>
            {name}
          </span>
        ))}
        {days.map((day) => (
          <button
            key={day}
            type="button"
            className={styles.day}
            aria-label={formatDay(day)}
            aria-pressed={day === selected}
            aria-current={day === today ? 'date' : undefined}
            data-outside={day < month || day >= nextMonth}
            onClick={() => onSelect(fromDay(day))}
          >
            {Number(fromDay(day).slice(-2))}
          </button>
        ))}
      </div>
      {value !== null && (
        <button type="button" className={styles.clear} onClick={() => onSelect(null)}>
          Remove date
        </button>
      )}
    </div>
  );
}
