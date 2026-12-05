import { useFormStatus } from 'react-dom';
import { Loader2 } from 'lucide-react';
import ColoredButton, { type ColoredButtonProps } from './colored-button';

/** Keeps form actions disabled while submitting, with feedback on the clicked action. */
export default function FormSubmitButton({
  children,
  pendingLabel,
  disabled,
  name,
  value,
  ...props
}: Omit<ColoredButtonProps, 'asChild' | 'type'> & { pendingLabel: string }) {
  const { pending, data } = useFormStatus();
  const submitting = pending && (!name || data?.get(name) === String(value));

  return (
    <ColoredButton {...props} type="submit" name={name} value={value} disabled={disabled || pending} aria-busy={submitting}>
      {submitting && <Loader2 aria-hidden="true" className="size-4 motion-safe:animate-spin" />}
      {submitting ? pendingLabel : children}
    </ColoredButton>
  );
}
