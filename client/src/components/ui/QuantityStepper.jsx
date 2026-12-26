import { Minus, Plus } from 'lucide-react';
import { cn } from '../../lib/utils';

export function QuantityStepper({
  value = 1,
  onChange,
  min = 1,
  max = 99,
  disabled = false,
  className,
  size = 'md',
}) {
  const set = (next) => onChange?.(Math.min(Math.max(next, min), Math.max(max, min)));
  const compact = size === 'sm';

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border border-line bg-white',
        compact ? 'h-8' : 'h-11',
        className,
      )}
    >
      <button
        type="button"
        onClick={() => set(value - 1)}
        disabled={disabled || value <= min}
        className={cn(
          'grid place-items-center rounded-full text-ink-soft transition hover:bg-paper disabled:opacity-35',
          compact ? 'h-8 w-8' : 'h-11 w-10',
        )}
        aria-label="Decrease quantity"
      >
        <Minus className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      </button>
      <span
        className={cn(
          'text-center text-xs font-semibold tabular',
          compact ? 'w-6' : 'w-8 text-sm',
        )}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => set(value + 1)}
        disabled={disabled || value >= max}
        className={cn(
          'grid place-items-center rounded-full text-ink-soft transition hover:bg-paper disabled:opacity-35',
          compact ? 'h-8 w-8' : 'h-11 w-10',
        )}
        aria-label="Increase quantity"
      >
        <Plus className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      </button>
    </div>
  );
}
