import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { cn } from '../../lib/utils';

export function StatCard({ label, value, icon: Icon, delta, hint, accent = 'brand', className }) {
  const positive = Number(delta) >= 0;
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border border-line bg-white p-5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12px] font-medium text-muted">{label}</p>
        {Icon && (
          <span
            className={cn(
              'grid h-9 w-9 place-items-center rounded-xl',
              accent === 'brand' && 'bg-brand-50 text-brand-700',
              accent === 'accent' && 'bg-accent-soft text-accent-dark',
              accent === 'sand' && 'bg-sand text-ink-soft',
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.8} />
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-[28px] leading-none tracking-tight text-ink tabular">
        {value}
      </p>
      <div className="mt-3 flex min-h-4 flex-wrap items-center gap-2">
        {delta !== undefined && delta !== null && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold',
              positive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600',
            )}
          >
            {positive ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {Math.abs(Number(delta)).toFixed(1)}%
          </span>
        )}
        {hint && <span className="text-[11px] text-muted">{hint}</span>}
      </div>
    </div>
  );
}
