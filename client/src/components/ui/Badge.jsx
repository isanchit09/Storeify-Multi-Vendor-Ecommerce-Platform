import { cn } from '../../lib/utils';
import { humanStatus } from '../../lib/utils';

const TONES = {
  neutral: 'border-line bg-paper text-ink-soft',
  brand: 'border-brand-200 bg-brand-50 text-brand-800',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  danger: 'border-rose-200 bg-rose-50 text-rose-800',
  accent: 'border-accent/20 bg-accent-soft text-accent-dark',
  dark: 'border-ink/15 bg-ink text-paper',
};

export function Badge({ children, status, tone, dot, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize leading-none',
        tone ? TONES[tone] : 'border-line bg-paper text-ink-soft',
        className,
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dot)} />}
      {children ?? humanStatus(status)}
    </span>
  );
}
