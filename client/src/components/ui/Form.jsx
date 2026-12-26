import { forwardRef } from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

export function Field({ label, htmlFor, error, hint, required, children, className }) {
  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label htmlFor={htmlFor} className="field-label">
          {label}
          {required && <span className="ml-0.5 text-accent">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1.5 flex items-start gap-1.5 text-[12px] font-medium text-rose-600">
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : (
        hint && <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{hint}</p>
      )}
    </div>
  );
}

export const Input = forwardRef(({ className, invalid, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'input-base',
      invalid && 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/10',
      className,
    )}
    aria-invalid={invalid || undefined}
    {...props}
  />
));
Input.displayName = 'Input';

export const Textarea = forwardRef(({ className, invalid, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'textarea-base',
      invalid && 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/10',
      className,
    )}
    aria-invalid={invalid || undefined}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

export const Select = forwardRef(({ className, invalid, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'select-base',
      invalid && 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/10',
      className,
    )}
    aria-invalid={invalid || undefined}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = 'Select';
