import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

export function Logo({ to = '/', tone = 'dark', compact = false, className }) {
  const light = tone === 'light';
  return (
    <Link
      to={to}
      className={cn('group inline-flex items-center gap-2.5', className)}
      aria-label="Storeify home"
    >
      <span
        className={cn(
          'relative grid h-9 w-9 place-items-center rounded-[11px] font-display text-[20px] font-semibold leading-none transition group-hover:-rotate-3',
          light ? 'bg-paper text-ink' : 'bg-ink text-paper',
        )}
      >
        S
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-accent" />
      </span>
      {!compact && (
        <span
          className={cn(
            'font-display text-[22px] font-semibold tracking-[-0.02em]',
            light ? 'text-paper' : 'text-ink',
          )}
        >
          Store<span className={light ? 'text-brand-300' : 'text-brand-700'}>ify</span>
        </span>
      )}
    </Link>
  );
}
