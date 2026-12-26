import { Star } from 'lucide-react';
import { cn } from '../../lib/utils';

export function RatingStars({ value = 0, count, size = 'sm', showValue = true, className }) {
  const rounded = Math.round(Number(value) || 0);
  const starClass = size === 'xs' ? 'h-3 w-3' : size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <span className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={cn(
              starClass,
              index < rounded ? 'fill-accent text-accent' : 'fill-transparent text-line',
            )}
            strokeWidth={1.6}
          />
        ))}
      </span>
      {showValue && (
        <span className="text-[11px] font-semibold tabular text-ink-soft">
          {Number(value || 0).toFixed(1)}
          {count !== undefined && (
            <span className="ml-1 font-normal text-muted">({count})</span>
          )}
        </span>
      )}
    </span>
  );
}
