import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '../../context/CartContext';
import { getErrorMessage } from '../../lib/api';
import { formatCurrency } from '../../lib/format';
import { cn } from '../../lib/utils';
import { Button, buttonStyles } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { PageLoader } from '../../components/ui/Spinner';
import { QuantityStepper } from '../../components/ui/QuantityStepper';

export function CartPage() {
  const { cart, loading, updateItem, removeItem, clearCart } = useCart();
  const [busyItem, setBusyItem] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);

  const summary = cart.summary;
  const progress = Math.min(
    100,
    Math.round((summary.subtotal / summary.freeShippingThreshold) * 100),
  );

  const changeQuantity = async (productId, quantity) => {
    setBusyItem(productId);
    try {
      await updateItem(productId, quantity);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not update that quantity.'));
    } finally {
      setBusyItem(null);
    }
  };

  const remove = async (productId) => {
    setBusyItem(productId);
    try {
      await removeItem(productId);
      toast.success('Item removed from your cart.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not remove that item.'));
    } finally {
      setBusyItem(null);
    }
  };

  const handleClear = async () => {
    setClearing(true);
    try {
      await clearCart();
      setConfirmClear(false);
      toast.success('Your cart is empty again.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not clear the cart.'));
    } finally {
      setClearing(false);
    }
  };

  if (loading && !cart.items.length) {
    return <PageLoader label="Opening your cart" />;
  }

  if (!cart.items.length) {
    return (
      <div className="container-page py-16 sm:py-20">
        <div className="mx-auto max-w-lg">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is waiting for something good"
            description="Wander the marketplace, find a thing or two, and they’ll be right here when you’re ready."
            action={
              <Link to="/products">
                <Button variant="dark" icon={ArrowRight}>
                  Browse the marketplace
                </Button>
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Nearly there</p>
          <h1 className="mt-2 text-[36px] leading-none sm:text-[46px]">Your cart.</h1>
        </div>
        <p className="text-[11.5px] text-muted">
          {summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'} from{' '}
          {cart.groups.length} {cart.groups.length === 1 ? 'shop' : 'shops'}
        </p>
      </div>

      <div className="mt-9 grid gap-8 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="space-y-4">
          {cart.groups.map((group) => (
            <div key={group.store.id} className="overflow-hidden rounded-2xl border border-line bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-5 py-3.5">
                <Link
                  to={`/stores/${group.store.slug}`}
                  className="inline-flex items-center gap-2 text-[12px] font-semibold text-ink transition hover:text-brand-700"
                >
                  <Store className="h-3.5 w-3.5 text-brand-700" />
                  {group.store.name}
                </Link>
                <span className="text-[10px] font-medium text-muted">
                  {group.shippingEstimate === 0
                    ? 'Free shipping'
                    : `${formatCurrency(group.shippingEstimate)} shipping`}
                </span>
              </div>

              <div className="divide-y divide-line/70">
                {group.items.map((item) => (
                  <div key={item.productId} className="flex gap-4 p-4 sm:p-5">
                    <Link
                      to={`/products/${item.productId}`}
                      className="h-[92px] w-[74px] shrink-0 overflow-hidden rounded-xl border border-line bg-sand sm:h-28 sm:w-24"
                    >
                      <ImageWithFallback src={item.image} alt={item.name} />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            to={`/products/${item.productId}`}
                            className="line-clamp-2 text-[13px] font-semibold leading-snug text-ink transition hover:text-brand-700 sm:text-sm"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-1 text-[10.5px] text-muted">
                            {formatCurrency(item.price)} each
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(item.productId)}
                          disabled={busyItem === item.productId}
                          className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                        <div className="flex items-center gap-2.5">
                          <QuantityStepper
                            value={item.quantity}
                            max={item.stock}
                            min={1}
                            size="sm"
                            disabled={busyItem === item.productId}
                            onChange={(next) => changeQuantity(item.productId, next)}
                          />
                          {busyItem === item.productId && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-muted" />
                          )}
                          {item.quantity >= item.stock && item.stock <= 5 && (
                            <span className="text-[9.5px] font-medium text-amber-700">
                              Max stock
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-semibold tabular text-ink">
                          {formatCurrency(item.lineTotal)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <Link
              to="/products"
              className="text-[11.5px] font-semibold text-brand-700 underline-offset-2 hover:underline"
            >
              ← Keep shopping
            </Link>
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="text-[11px] font-medium text-muted transition hover:text-rose-600"
            >
              Clear cart
            </button>
          </div>
        </div>

        <aside className="lg:sticky lg:top-28">
          <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 className="font-display text-xl text-ink">Order summary</h2>

            <div className="mt-4 rounded-xl bg-brand-50/70 px-3.5 py-3">
              <div className="flex items-center gap-2 text-[11px] font-medium text-brand-900">
                <Truck className="h-3.5 w-3.5 shrink-0" />
                {summary.freeShippingRemaining > 0
                  ? `${formatCurrency(summary.freeShippingRemaining)} away from free shipping`
                  : 'Free shipping unlocked on this cart'}
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-brand-200/70">
                <div
                  className={cn(
                    'h-full rounded-full transition-all duration-500',
                    progress >= 100 ? 'bg-brand-700' : 'bg-brand-500',
                  )}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-1.5 text-[9px] text-brand-800/60">
                Applied per store at checkout. Orders over ₹2,500 ship free.
              </p>
            </div>

            <dl className="mt-5 space-y-2.5 text-[12.5px]">
              <div className="flex items-center justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="font-medium tabular text-ink">{formatCurrency(summary.subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">Shipping estimate</dt>
                <dd className="font-medium tabular text-ink">
                  {summary.shippingEstimate === 0 ? 'Free' : formatCurrency(summary.shippingEstimate)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">Tax estimate (8%)</dt>
                <dd className="font-medium tabular text-ink">{formatCurrency(summary.taxEstimate)}</dd>
              </div>
              <div className="divider my-3" />
              <div className="flex items-baseline justify-between">
                <dt className="font-display text-lg text-ink">Total</dt>
                <dd className="font-display text-xl tabular text-ink">
                  {formatCurrency(summary.totalEstimate)}
                </dd>
              </div>
            </dl>

            <Link
              to="/checkout"
              className={buttonStyles({ variant: 'dark', size: 'lg', className: 'mt-5 w-full' })}
            >
              Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-muted">
              <ShieldCheck className="h-3.5 w-3.5" />
              Secure, simulated payment — no card details needed
            </p>
          </div>

          <div className="mt-3 rounded-2xl border border-line bg-paper/60 px-4 py-3.5">
            <p className="text-[10.5px] leading-relaxed text-muted">
              Your cart is split into one order per store, so each shop can fulfill and update
              your purchase independently.
            </p>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={handleClear}
        title="Clear your cart?"
        description="This removes every item from your cart. You can always add them again."
        confirmLabel="Clear cart"
        loading={clearing}
      />
    </div>
  );
}
