import { Badge } from '../ui/Badge';
import { ORDER_STATUS } from '../../lib/constants';
import { cn } from '../../lib/utils';

export function OrderStatusBadge({ status, className }) {
  const meta = ORDER_STATUS[status] || {
    label: status,
    badge: 'border-line bg-paper text-ink-soft',
    dot: 'bg-muted',
  };
  return (
    <Badge className={cn(meta.badge, className)} dot={meta.dot}>
      {meta.label}
    </Badge>
  );
}
