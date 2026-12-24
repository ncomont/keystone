import type { Forecast } from '../../../shared/forecast.ts';
import { type StepChanges, updateStep } from '../../../shared/operations.ts';
import type { Plan, Step } from '../../../shared/plan.ts';
import { DateField } from '../../components/DateField.tsx';
import { DelayNote } from '../../components/DelayNote.tsx';
import { AmountField, DaysField } from '../../components/fields.tsx';
import { TextArea, TitleField } from '../../components/TextArea.tsx';
import { usePlanStore } from '../../state/planStore.ts';
import { OutsideLinks } from './OutsideLinks.tsx';
import styles from './StepCard.module.css';
import { StepMenu } from './StepMenu.tsx';
import { StepStatusMenu } from './StepStatusMenu.tsx';

interface StepCardProps {
  plan: Plan;
  step: Step;
  forecast: Forecast | undefined;
}

export function StepCard({ plan, step, forecast }: StepCardProps) {
  const change = usePlanStore((store) => store.change);

  function update(changes: StepChanges) {
    change((current) => updateStep(current, step.id, changes));
  }

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <StepStatusMenu plan={plan} step={step} />
        <StepMenu plan={plan} step={step} />
      </div>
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
      <OutsideLinks plan={plan} step={step} />
      <TextArea
        className={styles.notes}
        label="Notes"
        placeholder="Add a note"
        value={step.notes}
        onChange={(notes) => update({ notes })}
      />
    </div>
  );
}
