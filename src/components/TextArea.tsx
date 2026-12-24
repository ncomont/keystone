import type { TextareaHTMLAttributes } from 'react';

interface TextAreaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'> {
  /** Read aloud. Avoid the word "name": Safari would suggest contacts. */
  label: string;
  value: string;
  onChange: (value: string) => void;
}

/** Keeps browsers and password managers from suggesting anything. */
const NO_SUGGESTIONS = {
  autoComplete: 'off',
  autoCorrect: 'off',
  writingsuggestions: 'false',
  'data-1p-ignore': true,
  'data-lpignore': true,
};

/** Text that grows with its content. */
export function TextArea({ label, value, onChange, className = '', ...props }: TextAreaProps) {
  return (
    <textarea
      {...NO_SUGGESTIONS}
      className={`nodrag nowheel ${className}`}
      aria-label={label}
      rows={1}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      {...props}
    />
  );
}

/** A title on one logical line: Enter confirms it. Gets the focus while it is empty. */
export function TitleField({
  value,
  onChange,
  onConfirm,
  ...props
}: TextAreaProps & { onConfirm?: () => void }) {
  return (
    <TextArea
      {...props}
      // A new item is created to be named right away.
      autoFocus={value === ''}
      value={value}
      onChange={(text) => onChange(text.replaceAll('\n', ' '))}
      onKeyDown={(event) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        event.currentTarget.blur();
        onConfirm?.();
      }}
    />
  );
}
