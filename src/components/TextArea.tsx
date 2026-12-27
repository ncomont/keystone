import { type ComponentProps, useLayoutEffect, useRef } from 'react';

interface TextAreaProps extends Omit<ComponentProps<'textarea'>, 'value' | 'onChange'> {
  /** Read aloud. Avoid the word "name": Safari would suggest contacts. */
  label: string;
  value: string;
  onChange: (value: string) => void;
}

/** Keeps browsers and password managers from suggesting anything. */
export const NO_SUGGESTIONS = {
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

/** A title on one logical line: Enter confirms it. Empty, it gets the focus as soon as it is shown. */
export function TitleField({
  value,
  onChange,
  onConfirm,
  ...props
}: TextAreaProps & { onConfirm?: () => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const isEmpty = value === '';

  // For popovers and dialogs: the browser reads it when they open. React only handles what is
  // already on screen, and does not set this attribute.
  useLayoutEffect(() => {
    if (ref.current) ref.current.autofocus = isEmpty;
  }, [isEmpty]);

  return (
    <TextArea
      {...props}
      ref={ref}
      // A new item is created to be named right away.
      autoFocus={isEmpty}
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
