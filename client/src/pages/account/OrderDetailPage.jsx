import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CreditCard,
  MapPin,
  Package,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { ordersApi, getErrorMessage } from '../../lib/api';
import { PAYMENT_LABELS, PAYMENT_METHOD_LABELS } from '../../lib/constants';
import { formatCurrency, formatDate, formatDateTime } from '../../lib/format';
import { fullAddress } from '../../lib/utils';
import { OrderStatusBadge } from '../../components/orders/OrderStatusBadge';
import { OrderTimeline } from '../../components/orders/OrderTimeline';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { PageLoader } from '../../components/ui/Spinner';
import { Textarea } from '../../components/ui/Form';

export function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    ordersApi
      .get(id)
      .then((result) => {
        if (active) setOrder(result);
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
  }, [id]);

  const cancelOrder = async () => {
    setCancelling(true);
    try {
      const updated = await ordersApi.cancel(id, reason || 'Cancelled by customer');
      setOrder(updated);
      setCancelOpen(false);
      setReason('');
      toast.success('Order cancelled. Any payment will be refunded.');
    } catch (cancelError) {
      toast.error(getErrorMessage(cancelError, 'Could not cancel this order.'));
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <PageLoader label="Loading your order" />;

  if (error || !order) {
    return (
      <EmptyState
        icon={Package}
        title="Order not found"
        description="This order may belong to another account, or the link may be out of date."
        action={
          <Link to="/account/orders">
            <Button variant="secondary" size="sm" icon={ArrowLeft}>
              Back to your orders
            </Button>
          </Link>
        }
      />
    );
  }

  const addressLines = fullAddress(order.shippingAddress);

  return (
    <div>
      <Link
        to="/account/orders"
        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted transition hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All orders
      </Link>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-[28px] leading-tight text-ink">{order.orderNumber}</h2>
            <OrderStatusBadge status={order.status} />
            <Badge
              tone={order.paymentStatus === 'paid' ? 'success' : order.paymentStatus === 'refunded' ? 'neutral' : 'warning'}
            >
              {PAYMENT_LABELS[order.paymentStatus] || order.paymentStatus}
            </Badge>
          </div>
          <p className="mt-1.5 text-[11px] text-muted">
            Placed {formatDateTime(order.placedAt)} · {order.store.name}
          </p>
        </div>
        {order.canCancel && (
          <Button variant="danger-ghost" size="sm" onClick={() => setCancelOpen(true)}>
            Cancel order
          </Button>
        )}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_330px] lg:items-start">
        <div className="space-y-5">
          <section className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="flex items-center gap-2 border-b border-line px-5 py-4">
              <Package className="h-4 w-4 text-brand-700" />
              <h3 className="text-[13px] font-semibold text-ink">Items in this order</h3>
              <span className="ml-auto text-[10.5px] text-muted">
                {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'}
              </span>
            </div>
            <div className="divide-y divide-line/70">
              {order.items.map((item) => (
                <div key={item.productId} className="flex gap-4 px-5 py-4">
                  <Link
                    to={`/products/${item.productId}`}
                    className="h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-sand"
                  >
                    <ImageWithFallback src={item.image} alt={item.name} />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/products/${item.productId}`}
                      className="text-[12.5px] font-semibold text-ink hover:text-brand-700"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 text-[10.5px] text-muted">
                      {formatCurrency(item.price)} × {item.quantity} · SKU {item.sku}
                    </p>
                    <p className="mt-2 text-[11px] font-semibold tabular text-ink">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <div className="mb-5 flex items-center gap-2">
              <Truck className="h-4 w-4 text-brand-700" />
              <h3 className="text-[13px] font-semibold text-ink">Tracking</h3>
              <span className="ml-auto text-[10px] text-muted">{order.store.name}</span>
            </div>

            {order.trackingNumber && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-paper/60 px-3.5 py-3">
                <div>
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-muted">
                    Tracking number
                  </p>
                  <p className="mt-0.5 text-[12px] font-semibold tabular text-ink">
                    {order.trackingNumber}
                  </p>
                </div>
                {order.estimatedDelivery && (
                  <p className="text-[10.5px] text-muted">
                    Estimated {formatDate(order.estimatedDelivery)}
                  </p>
                )}
              </div>
            )}

            <OrderTimeline order={order} />
          </section>

          {order.store?.slug && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-paper/60 px-5 py-4">
              <div>
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Fulfilled by
                </p>
                <p className="mt-0.5 text-[12.5px] font-semibold text-ink">{order.store.name}</p>
              </div>
              <Link
                to={`/stores/${order.store.slug}`}
                className="text-[11px] font-semibold text-brand-700 hover:underline"
              >
                Visit storefront →
              </Link>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-line bg-white p-5">
            <h3 className="font-display text-lg text-ink">Summary</h3>
            <dl className="mt-4 space-y-2.5 text-[12px]">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="font-medium tabular text-ink">{formatCurrency(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd className="font-medium tabular text-ink">
                  {order.shippingFee ? formatCurrency(order.shippingFee) : 'Free'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Tax</dt>
                <dd className="font-medium tabular text-ink">{formatCurrency(order.tax)}</dd>
              </div>
              <div className="divider my-2.5" />
              <div className="flex items-baseline justify-between">
                <dt className="font-display text-base text-ink">Total</dt>
                <dd className="font-display text-xl tabular text-ink">
                  {formatCurrency(order.total)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 rounded-xl bg-paper/70 px-3.5 py-3">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold text-ink-soft">
                <CreditCard className="h-3.5 w-3.5" />
                {PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod}
              </p>
              <p className="mt-1 text-[9.5px] text-muted">
                Payment is simulated in this demo environment.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-brand-700" />
              <h3 className="text-[13px] font-semibold text-ink">Shipping to</h3>
            </div>
            <div className="mt-3 space-y-0.5 text-[11.5px] leading-relaxed text-ink-soft">
              <p className="font-semibold text-ink">{order.shippingAddress.fullName}</p>
              {addressLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <p className="pt-1 text-muted">{order.shippingAddress.phone}</p>
            </div>
          </div>

          {order.customerNote && (
            <div className="rounded-2xl border border-line bg-paper/60 p-4">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-muted">
                Your note
              </p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-soft">
                “{order.customerNote}”
              </p>
            </div>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={cancelOrder}
        title={`Cancel ${order.orderNumber}?`}
        description="The store will stop preparing this order. If it was already paid, the payment is marked refunded."
        confirmLabel="Cancel this order"
        cancelLabel="Keep order"
        loading={cancelling}
      >
        <div className="w-full">
          <p className="text-[12px] leading-relaxed text-ink-soft">
            Let the shop know why, if you’d like. This is optional.
          </p>
          <Textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Changed my mind, ordered the wrong size…"
            className="mt-3 min-h-20 text-xs"
            maxLength={300}
          />
        </div>
      </ConfirmDialog>
    </div>
  );
}
