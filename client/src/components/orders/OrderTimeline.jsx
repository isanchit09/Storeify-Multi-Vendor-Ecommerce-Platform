import { Check, Clock, X } from 'lucide-react';
import { ORDER_STATUS } from '../../lib/constants';
import { formatDateTime } from '../../lib/format';
import { cn } from '../../lib/utils';

const STAGES = ['pending', 'confirmed', 'packed', 'shipped', 'delivered'];

export function OrderTimeline({ order }) {
  const history = order?.statusHistory || [];
  const historyMap = new Map();
  history.forEach((entry) => {
    if (!historyMap.has(entry.status)) historyMap.set(entry.status, entry);
  });

  const isCancelled = order?.status === 'cancelled';
  const currentIndex = STAGES.indexOf(order?.status);

  if (isCancelled) {
    const cancelledEvent = historyMap.get('cancelled');
    return (
      <ol className="relative space-y-0">
        <li className="relative flex gap-4 pb-6">
          <span className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-700 text-white">
            <Check className="h-4 w-4" />
          </span>
          <span className="absolute left-4 top-8 h-full w-px bg-line" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-ink">Order placed</p>
            <p className="mt-0.5 text-xs text-muted">
              {formatDateTime(historyMap.get('pending')?.at || order.placedAt)}
            </p>
          </div>
        </li>
        <li className="relative flex gap-4">
          <span className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-rose-100 text-rose-600">
            <X className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">Cancelled</p>
            <p className="mt-0.5 text-xs text-muted">
              {formatDateTime(cancelledEvent?.at || order.updatedAt)}
            </p>
            {(cancelledEvent?.note || order.cancellationReason) && (
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                {cancelledEvent?.note || order.cancellationReason}
              </p>
            )}
          </div>
        </li>
      </ol>
    );
  }

  return (
    <ol className="relative">
      {STAGES.map((stage, index) => {
        const entry = historyMap.get(stage);
        const completed = index <= currentIndex;
        const active = index === currentIndex;
        const isLast = index === STAGES.length - 1;
        return (
          <li key={stage} className={cn('relative flex gap-4', !isLast && 'pb-6')}>
            {!isLast && (
              <span
                className={cn(
                  'absolute left-4 top-8 h-[calc(100%-16px)] w-px',
                  completed && index < currentIndex ? 'bg-brand-300' : 'bg-line',
                )}
                aria-hidden="true"
              />
            )}
            <span
              className={cn(
                'relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border transition',
                completed
                  ? 'border-brand-700 bg-brand-700 text-white'
                  : 'border-line bg-white text-muted',
                active && 'ring-4 ring-brand-100',
              )}
            >
              {completed ? (
                <Check className="h-4 w-4" />
              ) : (
                <Clock className="h-3.5 w-3.5" />
              )}
            </span>
            <div className="pt-0.5">
              <p
                className={cn(
                  'text-sm font-semibold',
                  completed ? 'text-ink' : 'text-muted',
                )}
              >
                {ORDER_STATUS[stage].label}
              </p>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-muted">
                {entry?.note || ORDER_STATUS[stage].description}
              </p>
              {entry?.at && (
                <p className="mt-1 text-[11px] font-medium tabular text-ink-soft/70">
                  {formatDateTime(entry.at)}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
