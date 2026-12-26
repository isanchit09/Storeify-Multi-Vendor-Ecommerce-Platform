import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Package, Search, Truck } from 'lucide-react';
import { ordersApi, getErrorMessage } from '../../lib/api';
import { ORDER_STATUS_OPTIONS } from '../../lib/constants';
import { formatCurrency, formatDate } from '../../lib/format';
import { cn } from '../../lib/utils';
import { OrderStatusBadge } from '../../components/orders/OrderStatusBadge';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { Pagination } from '../../components/ui/Pagination';
import { Skeleton } from '../../components/ui/Skeleton';

export function OrdersPage() {
  const [searchParams] = useSearchParams();
  const justPlaced = searchParams.get('placed') === '1';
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
    ordersApi
      .list({ status, q: query, page, limit: 6 })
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
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-[28px] text-ink">Orders &amp; tracking</h2>
          <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
            Every purchase from every shop, with its own fulfillment timeline.
          </p>
        </div>
        {!loading && data.meta && (
          <p className="text-[11px] text-muted">
            {data.meta.total} {data.meta.total === 1 ? 'order' : 'orders'}
          </p>
        )}
      </div>

      {justPlaced && (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <p className="text-[12.5px] font-semibold text-emerald-900">Your order is in.</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-emerald-800/80">
              We’ve sent it to the shops. Each one will confirm and update its own tracking here
              as it moves.
            </p>
          </div>
        </div>
      )}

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
            placeholder="Order number or product…"
            className="input-base h-10 pl-9 text-xs"
          />
        </form>
      </div>

      <div className="mt-5">
        {error ? (
          <EmptyState
            icon={Package}
            title="Orders are taking a moment"
            description="We couldn’t load your order history. Please try again."
            action={
              <Button variant="secondary" size="sm" onClick={() => setReloadKey((key) => key + 1)}>
                Try again
              </Button>
            }
          />
        ) : loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="h-[170px] rounded-2xl" />
            ))}
          </div>
        ) : data.items.length === 0 ? (
          <EmptyState
            icon={Package}
            title={query || status ? 'No orders match that' : 'No orders just yet'}
            description={
              query || status
                ? 'Try a different status or search term.'
                : 'When you place an order, it will appear here with its own tracking timeline.'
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
                <Link to="/products">
                  <Button variant="dark" size="sm">
                    Find something good
                  </Button>
                </Link>
              )
            }
          />
        ) : (
          <>
            <div className="space-y-3">
              {data.items.map((order) => (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-line bg-white transition hover:border-ink/20 hover:shadow-card"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-4 py-3 sm:px-5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <p className="text-[12px] font-semibold text-ink">{order.orderNumber}</p>
                      <span className="text-[10.5px] text-muted">
                        Placed {formatDate(order.placedAt)}
                      </span>
                      {order.store?.slug && (
                        <Link
                          to={`/stores/${order.store.slug}`}
                          className="text-[10.5px] font-medium text-brand-700 hover:underline"
                        >
                          {order.store.name}
                        </Link>
                      )}
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>

                  <div className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-3">
                        {order.items.slice(0, 3).map((item) => (
                          <div
                            key={item.productId}
                            className="h-16 w-12 overflow-hidden rounded-lg border-2 border-white bg-sand shadow-sm"
                          >
                            <ImageWithFallback src={item.image} alt={item.name} />
                          </div>
                        ))}
                        {order.items.length > 3 && (
                          <span className="grid h-16 w-12 place-items-center rounded-lg border-2 border-white bg-paper text-[10px] font-semibold text-muted">
                            +{order.items.length - 3}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="line-clamp-1 text-[12px] font-medium text-ink">
                          {order.items.map((item) => item.name).join(', ')}
                        </p>
                        <p className="mt-1 text-[10.5px] text-muted">
                          {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'} ·{' '}
                          {order.paymentStatus === 'refunded'
                            ? 'Refunded'
                            : order.paymentMethod === 'cod' && order.paymentStatus !== 'paid'
                              ? 'Payment on delivery'
                              : 'Paid'}
                        </p>
                        {order.trackingNumber && (
                          <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-brand-700">
                            <Truck className="h-3 w-3" />
                            {order.trackingNumber}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-line pt-3 sm:ml-auto sm:border-0 sm:pt-0">
                      <div className="text-right">
                        <p className="text-[10px] uppercase tracking-wide text-muted">Total</p>
                        <p className="text-[13px] font-semibold tabular text-ink">
                          {formatCurrency(order.total)}
                        </p>
                      </div>
                      <Link to={`/account/orders/${order.id}`}>
                        <Button variant="secondary" size="sm">
                          View details
                        </Button>
                      </Link>
                    </div>
                  </div>

                  {order.status === 'shipped' && (
                    <div className="flex items-center gap-2 border-t border-violet-100 bg-violet-50/60 px-4 py-2.5 text-[10.5px] text-violet-800 sm:px-5">
                      <Truck className="h-3.5 w-3.5" />
                      On its way
                      {order.estimatedDelivery
                        ? ` · estimated ${formatDate(order.estimatedDelivery)}`
                        : ''}
                    </div>
                  )}
                </article>
              ))}
            </div>

            <Pagination
              className="mt-8"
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
