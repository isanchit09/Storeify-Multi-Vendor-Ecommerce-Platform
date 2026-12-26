import { PackageOpen } from 'lucide-react';
import { cn } from '../../lib/utils';

export function EmptyState({
  icon: Icon = PackageOpen,
  title,
  description,
  action,
  className,
  compact = false,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-paper/60 px-6 text-center',
        compact ? 'py-10' : 'py-16 sm:py-20',
        className,
      )}
    >
      <div className="grid h-14 w-14 place-items-center rounded-2xl border border-line bg-white text-muted shadow-sm">
        <Icon className="h-6 w-6" strokeWidth={1.7} />
      </div>
      <h3 className="mt-5 font-display text-xl text-ink">{title}</h3>
      {description && (
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
