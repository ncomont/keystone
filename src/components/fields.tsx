import { centsToInput, inputToCents } from '../lib/money.ts';
import { ParsedField } from './ParsedField.tsx';

interface FieldProps {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
}

/** An amount in cents, typed in euros. */
export function AmountField(props: FieldProps) {
  return <ParsedField {...props} prefix="€" format={centsToInput} parse={inputToCents} />;
}

/** A number of days, at least one. */
export function DaysField(props: FieldProps) {
  return (
    <ParsedField
      {...props}
      suffix={props.value === 1 ? 'day' : 'days'}
      format={(days) => String(days ?? '')}
      parse={(text) => {
        if (text.trim() === '') return null;
        const days = Number(text);
        return Number.isInteger(days) && days > 0 ? days : undefined;
      }}
    />
  );
}
