import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export function Spinner({ className }) {
  return <Loader2 className={cn('h-5 w-5 animate-spin text-brand-700', className)} />;
}

export function PageLoader({ label = 'Loading' }) {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center gap-4">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-ink text-paper">
        <span className="font-display text-lg">V</span>
      </div>
      <div className="flex items-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" />
        {label}…
      </div>
    </div>
  );
}
