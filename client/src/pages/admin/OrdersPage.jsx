import { useEffect, useState } from 'react';
import { ClipboardList, Eye, Search } from 'lucide-react';
import { toast } from 'sonner';
import { adminApi, getErrorMessage } from '../../lib/api';
import {
  ORDER_STATUS_OPTIONS,
  PAYMENT_LABELS,
  PAYMENT_METHOD_LABELS,
} from '../../lib/constants';
import { formatCurrency, formatDate, formatDateTime } from '../../lib/format';
import { fullAddress } from '../../lib/utils';
import { cn } from '../../lib/utils';
import { OrderStatusBadge } from '../../components/orders/OrderStatusBadge';
import { OrderTimeline } from '../../components/orders/OrderTimeline';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { Modal } from '../../components/ui/Modal';
import { Pagination } from '../../components/ui/Pagination';
import { Spinner } from '../../components/ui/Spinner';
import { TableSkeleton } from '../../components/ui/Skeleton';

export function AdminOrdersPage() {
  const [status, setStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], meta: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [detailId, setDetailId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    adminApi
      .orders({ status, q: query, page, limit: 10 })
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

  const openDetail = async (orderId) => {
    setDetailId(orderId);
    setDetail(null);
    setDetailLoading(true);
    try {
      setDetail(await adminApi.order(orderId));
    } catch (detailError) {
      toast.error(getErrorMessage(detailError, 'Could not load that order.'));
      setDetailId(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => {
    setDetailId(null);
    setDetail(null);
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Marketplace ledger</p>
          <h1 className="mt-2 text-[28px] leading-tight text-ink sm:text-[32px]">Orders</h1>
          <p className="mt-1.5 text-[12px] text-muted">
            {loading ? 'Loading orders…' : `${data.meta?.total || 0} orders across every store`}
          </p>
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
            placeholder="Order number, customer or store…"
            className="input-base h-10 pl-9 text-xs"
          />
        </form>
      </div>

      <div className="mt-5">
        {error ? (
          <EmptyState
            icon={ClipboardList}
            title="Couldn’t load orders"
            description="Something went wrong talking to the API. Please try again."
            action={
              <Button variant="secondary" size="sm" onClick={() => setReloadKey((key) => key + 1)}>
                Try again
              </Button>
            }
          />
        ) : loading ? (
          <TableSkeleton rows={8} />
        ) : data.items.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No orders match that"
            description="Try a different status or search term."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setStatus('');
                  setSearchTerm('');
                  setQuery('');
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <>
            <div className="table-shell overflow-x-auto">
              <table className="table-base min-w-[1020px]">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Store</th>
                    <th>Placed</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th className="text-right">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <p className="text-[11.5px] font-semibold text-ink">{order.orderNumber}</p>
                        <p className="mt-0.5 text-[9.5px] text-muted">
                          {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'}
                        </p>
                      </td>
                      <td>
                        <p className="text-[11.5px] font-medium text-ink">{order.customer?.name || '—'}</p>
                        <p className="mt-0.5 text-[9.5px] text-muted">{order.customer?.email}</p>
                      </td>
                      <td className="text-[11px] text-ink-soft">{order.store?.name}</td>
                      <td className="whitespace-nowrap text-[10.5px] text-muted">
                        {formatDate(order.placedAt)}
                      </td>
                      <td className="text-[11.5px] font-semibold tabular text-ink">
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
                      <td>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => openDetail(order.id)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1.5 text-[10px] font-semibold text-ink-soft transition hover:border-ink/30 hover:text-ink"
                          >
                            <Eye className="h-3 w-3" />
                            View
                          </button>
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

      <Modal
        open={Boolean(detailId)}
        onClose={closeDetail}
        title={detail ? detail.orderNumber : 'Order details'}
        description={
          detail ? `${detail.customer?.name} · ${detail.store?.name} · ${formatDateTime(detail.placedAt)}` : ''
        }
        width="2xl"
        footer={
          <Button variant="secondary" size="sm" onClick={closeDetail}>
            Close
          </Button>
        }
      >
        {detailLoading || !detail ? (
          <div className="flex min-h-40 items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <OrderStatusBadge status={detail.status} />
              <Badge
                tone={
                  detail.paymentStatus === 'paid'
                    ? 'success'
                    : detail.paymentStatus === 'refunded'
                      ? 'neutral'
                      : 'warning'
                }
              >
                {PAYMENT_LABELS[detail.paymentStatus] || detail.paymentStatus}
              </Badge>
              <span className="text-[10.5px] text-muted">
                {PAYMENT_METHOD_LABELS[detail.paymentMethod] || detail.paymentMethod}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-paper/50 p-3.5">
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Customer
                </p>
                <p className="mt-1.5 text-[12px] font-semibold text-ink">{detail.customer?.name}</p>
                <p className="text-[10.5px] text-muted">{detail.customer?.email}</p>
                {detail.customer?.phone && (
                  <p className="text-[10.5px] text-muted">{detail.customer.phone}</p>
                )}
              </div>
              <div className="rounded-xl border border-line bg-paper/50 p-3.5">
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Shipping address
                </p>
                <p className="mt-1.5 text-[11.5px] font-semibold text-ink">
                  {detail.shippingAddress.fullName}
                </p>
                {fullAddress(detail.shippingAddress).map((line) => (
                  <p key={line} className="text-[10.5px] text-muted">
                    {line}
                  </p>
                ))}
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-line">
              <div className="border-b border-line bg-paper/60 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                {detail.itemCount} items from {detail.store?.name}
              </div>
              <div className="divide-y divide-line/70">
                {detail.items.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3 px-4 py-3">
                    <div className="h-12 w-10 overflow-hidden rounded-lg border border-line bg-sand">
                      <ImageWithFallback src={item.image} alt={item.name} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-[11.5px] font-semibold text-ink">{item.name}</p>
                      <p className="text-[9.5px] text-muted">
                        {formatCurrency(item.price)} × {item.quantity} · {item.sku}
                      </p>
                    </div>
                    <p className="text-[11px] font-semibold tabular text-ink">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="space-y-1.5 border-t border-line bg-paper/40 px-4 py-3 text-[11px]">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span className="tabular">{formatCurrency(detail.subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Shipping</span>
                  <span className="tabular">
                    {detail.shippingFee ? formatCurrency(detail.shippingFee) : 'Free'}
                  </span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Tax</span>
                  <span className="tabular">{formatCurrency(detail.tax)}</span>
                </div>
                <div className="flex justify-between pt-1 text-ink">
                  <span className="font-semibold">Total</span>
                  <span className="font-semibold tabular">{formatCurrency(detail.total)}</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                Timeline
              </h3>
              <OrderTimeline order={detail} />
            </div>

            {detail.customerNote && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3">
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-amber-800">
                  Customer note
                </p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-amber-900">
                  “{detail.customerNote}”
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
