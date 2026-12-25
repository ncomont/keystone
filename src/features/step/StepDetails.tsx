import type { ReactNode } from 'react';
import type { Forecast } from '../../../shared/forecast.ts';
import { type StepChanges, updateStep } from '../../../shared/operations.ts';
import type { Step } from '../../../shared/plan.ts';
import { DateField } from '../../components/DateField.tsx';
import { DelayNote } from '../../components/DelayNote.tsx';
import { AmountField, DaysField } from '../../components/fields.tsx';
import { TextArea, TitleField } from '../../components/TextArea.tsx';
import { usePlanStore } from '../../state/planStore.ts';
import styles from './StepDetails.module.css';

interface StepDetailsProps {
  step: Step;
  forecast: Forecast | undefined;
  /** Links, between the fields and the notes. */
  children: ReactNode;
}

/** Everything that can be filled in about a step, on its card or on the sheet of phones. */
export function StepDetails({ step, forecast, children }: StepDetailsProps) {
  const change = usePlanStore((store) => store.change);

  function update(changes: StepChanges) {
    change((current) => updateStep(current, step.id, changes));
  }

  return (
    <>
      <TitleField
        className={styles.title}
        label="Step title"
        placeholder="What needs doing?"
        value={step.name}
        onChange={(name) => update({ name })}
      />
      <DelayNote forecast={forecast} />
      <div className={styles.fields}>
        <AmountField
          label="Estimate"
          value={step.estimateCents}
          onChange={(estimateCents) => update({ estimateCents })}
        />
        <AmountField
          label="Paid"
          value={step.paidCents}
          onChange={(paidCents) => update({ paidCents })}
        />
        <DateField label="Due" value={step.dueDate} onChange={(dueDate) => update({ dueDate })} />
        <DaysField
          label="Takes"
          value={step.durationDays}
          onChange={(durationDays) => update({ durationDays })}
        />
      </div>
      {children}
      <TextArea
        className={styles.notes}
        label="Notes"
        placeholder="Add a note"
        value={step.notes}
        onChange={(notes) => update({ notes })}
      />
    </>
  );
}
