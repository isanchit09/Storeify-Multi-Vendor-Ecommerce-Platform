import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ClipboardList, Search } from 'lucide-react';
import { getErrorMessage, merchantApi } from '../../lib/api';
import { ORDER_STATUS_OPTIONS, PAYMENT_LABELS } from '../../lib/constants';
import { formatCurrency, formatDate } from '../../lib/format';
import { cn } from '../../lib/utils';
import { OrderStatusBadge } from '../../components/orders/OrderStatusBadge';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { TableSkeleton } from '../../components/ui/Skeleton';

export function MerchantOrdersPage() {
  const [status, setStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], meta: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    merchantApi
      .orders({ status, q: query, page, limit: 8 })
      .then((result) => {
        if (active) setData(result);
      })
      .catch((loadError) => {
        if (active) setError(loadError);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [status, query, page, reloadKey]);

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQuery(searchTerm.trim());
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Fulfillment</p>
          <h1 className="mt-2 text-[28px] leading-tight text-ink sm:text-[32px]">Orders</h1>
          <p className="mt-1.5 text-[12px] text-muted">
            {loading ? 'Loading orders…' : `${data.meta?.total || 0} orders for your store`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-line bg-white px-3 py-1.5 text-[10px] font-medium text-muted sm:inline-flex">
            Each order belongs to your store only
          </span>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3">
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {[{ value: '', label: 'All orders' }, ...ORDER_STATUS_OPTIONS].map((option) => (
            <button
              key={option.value || 'all'}
              type="button"
              onClick={() => {
                setStatus(option.value);
                setPage(1);
              }}
              className={cn(
                'shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition',
                status === option.value
                  ? 'border-ink bg-ink text-paper'
                  : 'border-line bg-white text-ink-soft hover:border-ink/25 hover:text-ink',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <form onSubmit={submitSearch} className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted/70" />
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search order number, customer or product…"
            className="input-base h-10 pl-9 text-xs"
          />
        </form>
      </div>

      <div className="mt-5">
        {error ? (
          <EmptyState
            icon={ClipboardList}
            title="Orders are taking a moment"
            description={getErrorMessage(error, 'We couldn’t load your orders.')}
            action={
              <Button variant="secondary" size="sm" onClick={() => setReloadKey((key) => key + 1)}>
                Try again
              </Button>
            }
          />
        ) : loading ? (
          <TableSkeleton rows={7} />
        ) : data.items.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={query || status ? 'No orders match that' : 'No orders yet'}
            description={
              query || status
                ? 'Try a different search term or status filter.'
                : 'When a customer buys from your shop, the order will land here.'
            }
            action={
              query || status ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSearchTerm('');
                    setQuery('');
                    setStatus('');
                    setPage(1);
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <Link to={`/merchant/store`}>
                  <Button variant="secondary" size="sm">
                    Polish your storefront
                  </Button>
                </Link>
              )
            }
          />
        ) : (
          <>
            <div className="table-shell overflow-x-auto">
              <table className="table-base min-w-[900px]">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Placed</th>
                    <th className="text-right">Manage</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <Link
                          to={`/merchant/orders/${order.id}`}
                          className="text-[12px] font-semibold text-ink hover:text-brand-700"
                        >
                          {order.orderNumber}
                        </Link>
                        <p className="mt-0.5 text-[10px] text-muted">
                          {order.itemCount} {order.itemCount === 1 ? 'unit' : 'units'}
                        </p>
                      </td>
                      <td>
                        <p className="text-[12px] font-medium text-ink">{order.customer?.name || '—'}</p>
                        <p className="mt-0.5 text-[10px] text-muted">{order.customer?.email}</p>
                      </td>
                      <td className="max-w-[180px]">
                        <p className="line-clamp-2 text-[11px] leading-snug text-ink-soft">
                          {order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ')}
                        </p>
                      </td>
                      <td className="whitespace-nowrap text-[12px] font-semibold tabular text-ink">
                        {formatCurrency(order.total)}
                      </td>
                      <td>
                        <Badge
                          tone={
                            order.paymentStatus === 'paid'
                              ? 'success'
                              : order.paymentStatus === 'refunded'
                                ? 'neutral'
                                : 'warning'
                          }
                        >
                          {PAYMENT_LABELS[order.paymentStatus] || order.paymentStatus}
                        </Badge>
                      </td>
                      <td>
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="whitespace-nowrap text-[11px] text-muted">
                        {formatDate(order.placedAt)}
                      </td>
                      <td>
                        <div className="flex justify-end">
                          <Link
                            to={`/merchant/orders/${order.id}`}
                            className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-[10.5px] font-semibold text-ink-soft transition hover:border-ink/30 hover:text-ink"
                          >
                            Manage
                            <ArrowUpRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              className="mt-6"
              page={data.meta?.page || 1}
              totalPages={data.meta?.totalPages || 1}
              total={data.meta?.total}
              limit={data.meta?.limit}
              onChange={setPage}
            />
          </>
        )}
      </div>
    </div>
  );
}
