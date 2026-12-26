import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Mail,
  MapPin,
  Phone,
  Truck,
  UserRound,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { getErrorMessage, merchantApi } from '../../lib/api';
import {
  NEXT_STATUS_ACTION,
  PAYMENT_LABELS,
  PAYMENT_METHOD_LABELS,
} from '../../lib/constants';
import { formatCurrency, formatDate, formatDateTime } from '../../lib/format';
import { fullAddress } from '../../lib/utils';
import { OrderStatusBadge } from '../../components/orders/OrderStatusBadge';
import { OrderTimeline } from '../../components/orders/OrderTimeline';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { Input, Textarea } from '../../components/ui/Form';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { PageLoader } from '../../components/ui/Spinner';

export function MerchantOrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [working, setWorking] = useState(false);
  const [tracking, setTracking] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    merchantApi
      .order(id)
      .then((result) => {
        if (!active) return;
        setOrder(result);
        setTracking(result.trackingNumber || '');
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

  const advance = async () => {
    if (!order?.nextStatus) return;
    setWorking(true);
    try {
      const updated = await merchantApi.updateOrderStatus(order.id, {
        status: order.nextStatus,
        ...(order.nextStatus === 'shipped' && tracking ? { trackingNumber: tracking } : {}),
      });
      setOrder(updated);
      setTracking(updated.trackingNumber || tracking);
      toast.success(`Order marked as ${updated.status}.`);
    } catch (updateError) {
      toast.error(getErrorMessage(updateError, 'Could not update this order.'));
    } finally {
      setWorking(false);
    }
  };

  const cancelOrder = async () => {
    setWorking(true);
    try {
      const updated = await merchantApi.updateOrderStatus(order.id, {
        status: 'cancelled',
        note: cancelReason || 'Cancelled by the store',
      });
      setOrder(updated);
      setCancelOpen(false);
      setCancelReason('');
      toast.success('Order cancelled. Stock has been restored.');
    } catch (cancelError) {
      toast.error(getErrorMessage(cancelError, 'Could not cancel this order.'));
    } finally {
      setWorking(false);
    }
  };

  if (loading) return <PageLoader label="Loading order" />;

  if (error || !order) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="Order not found"
        description="This order may belong to another store, or the link may be out of date."
        action={
          <Link to="/merchant/orders">
            <Button variant="secondary" size="sm" icon={ArrowLeft}>
              Back to orders
            </Button>
          </Link>
        }
      />
    );
  }

  const addressLines = fullAddress(order.shippingAddress);
  const canCancel = ['pending', 'confirmed', 'packed'].includes(order.status);
  const nextAction = order.nextStatus ? NEXT_STATUS_ACTION[order.nextStatus] : null;

  return (
    <div>
      <Link
        to="/merchant/orders"
        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted transition hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Orders
      </Link>

      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-[28px] leading-tight text-ink">{order.orderNumber}</h1>
            <OrderStatusBadge status={order.status} />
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
          </div>
          <p className="mt-1.5 text-[11px] text-muted">
            Placed {formatDateTime(order.placedAt)} · {order.itemCount}{' '}
            {order.itemCount === 1 ? 'item' : 'items'} · {order.store.name}
          </p>
        </div>
        {canCancel && (
          <Button variant="danger-ghost" size="sm" icon={X} onClick={() => setCancelOpen(true)}>
            Cancel order
          </Button>
        )}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_340px] lg:items-start">
        <div className="space-y-5">
          <section className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="flex items-center gap-2 border-b border-line px-5 py-4">
              <ClipboardList className="h-4 w-4 text-brand-700" />
              <h2 className="text-[13px] font-semibold text-ink">Items to fulfill</h2>
              <span className="ml-auto text-[10.5px] text-muted">{order.itemCount} units</span>
            </div>
            <div className="divide-y divide-line/70">
              {order.items.map((item) => (
                <div key={item.productId} className="flex gap-4 px-5 py-4">
                  <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-sand">
                    <ImageWithFallback src={item.image} alt={item.name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] font-semibold text-ink">{item.name}</p>
                    <p className="mt-1 text-[10.5px] text-muted">
                      {formatCurrency(item.price)} × {item.quantity} · SKU {item.sku}
                    </p>
                    <p className="mt-2 text-[11.5px] font-semibold tabular text-ink">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {order.customerNote && (
            <section className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-amber-800">
                Note from the customer
              </p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-amber-900">
                “{order.customerNote}”
              </p>
            </section>
          )}

          <section className="rounded-2xl border border-line bg-white p-5">
            <div className="mb-5 flex items-center gap-2">
              <Truck className="h-4 w-4 text-brand-700" />
              <h2 className="text-[13px] font-semibold text-ink">Fulfillment timeline</h2>
            </div>
            <OrderTimeline order={order} />
          </section>

          {order.trackingNumber && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-paper/60 px-5 py-4">
              <div>
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Tracking number
                </p>
                <p className="mt-0.5 text-[13px] font-semibold tabular text-ink">
                  {order.trackingNumber}
                </p>
              </div>
              {order.estimatedDelivery && (
                <p className="text-[10.5px] text-muted">
                  Estimated delivery {formatDate(order.estimatedDelivery)}
                </p>
              )}
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="font-display text-lg text-ink">Fulfillment</h2>
            {order.nextStatus ? (
              <>
                <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                  Moving the order to{' '}
                  <span className="font-semibold text-ink">{order.nextStatus}</span> updates the
                  customer’s tracking timeline.
                </p>
                {order.nextStatus === 'shipped' && (
                  <div className="mt-4">
                    <label htmlFor="tracking" className="field-label">
                      Tracking number
                    </label>
                    <Input
                      id="tracking"
                      value={tracking}
                      onChange={(event) => setTracking(event.target.value)}
                      placeholder="Auto-generated if left blank"
                      className="text-xs"
                    />
                  </div>
                )}
                <Button
                  variant="dark"
                  size="md"
                  className="mt-4 w-full"
                  loading={working}
                  onClick={advance}
                >
                  {nextAction}
                </Button>
              </>
            ) : order.status === 'delivered' ? (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-3 text-[11.5px] font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4" />
                This order is complete.
              </div>
            ) : order.status === 'cancelled' ? (
              <div className="mt-3 rounded-xl bg-rose-50 px-3.5 py-3 text-[11.5px] text-rose-800">
                This order was cancelled and stock restored.
              </div>
            ) : null}
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center gap-2">
              <UserRound className="h-4 w-4 text-brand-700" />
              <h2 className="text-[13px] font-semibold text-ink">Customer</h2>
            </div>
            <div className="mt-3">
              <p className="text-[12.5px] font-semibold text-ink">{order.customer?.name}</p>
              <a
                href={`mailto:${order.customer?.email}`}
                className="mt-1 flex items-center gap-1.5 text-[11px] text-muted hover:text-ink"
              >
                <Mail className="h-3 w-3" />
                {order.customer?.email}
              </a>
              {order.customer?.phone && (
                <a
                  href={`tel:${order.customer.phone}`}
                  className="mt-1 flex items-center gap-1.5 text-[11px] text-muted hover:text-ink"
                >
                  <Phone className="h-3 w-3" />
                  {order.customer.phone}
                </a>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-brand-700" />
              <h2 className="text-[13px] font-semibold text-ink">Shipping to</h2>
            </div>
            <div className="mt-3 space-y-0.5 text-[11.5px] leading-relaxed text-ink-soft">
              <p className="font-semibold text-ink">{order.shippingAddress.fullName}</p>
              {addressLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <p className="pt-1 text-muted">{order.shippingAddress.phone}</p>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="font-display text-lg text-ink">Payment</h2>
            <p className="mt-1 text-[11px] text-muted">
              {PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod}
            </p>
            <dl className="mt-4 space-y-2 text-[11.5px]">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="tabular text-ink">{formatCurrency(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd className="tabular text-ink">
                  {order.shippingFee ? formatCurrency(order.shippingFee) : 'Free'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Tax</dt>
                <dd className="tabular text-ink">{formatCurrency(order.tax)}</dd>
              </div>
              <div className="divider my-2" />
              <div className="flex justify-between">
                <dt className="font-semibold text-ink">Order total</dt>
                <dd className="font-display text-base tabular text-ink">
                  {formatCurrency(order.total)}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-[9.5px] leading-relaxed text-muted">
              Payments are simulated in this phase. The platform records paid and refund states so
              fulfillment flows can be tested end to end.
            </p>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={cancelOrder}
        title={`Cancel ${order.orderNumber}?`}
        description="The order will stop fulfillment, payment will be marked refunded if it was paid, and stock will be returned to your inventory."
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        loading={working}
      >
        <div className="w-full">
          <p className="text-[12px] leading-relaxed text-ink-soft">
            Add an optional reason for the customer.
          </p>
          <Textarea
            value={cancelReason}
            onChange={(event) => setCancelReason(event.target.value)}
            placeholder="Out of stock, unable to ship to this address…"
            className="mt-3 min-h-20 text-xs"
            maxLength={300}
          />
        </div>
      </ConfirmDialog>
    </div>
  );
}
