import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  Banknote,
  Check,
  CreditCard,
  LockKeyhole,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { applyApiErrors, getErrorMessage, ordersApi } from '../../lib/api';
import { checkoutSchema } from '../../lib/validation';
import { formatCurrency } from '../../lib/format';
import { cn } from '../../lib/utils';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Field, Input, Textarea } from '../../components/ui/Form';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { PageLoader } from '../../components/ui/Spinner';

const ADDRESS_FIELDS = [
  { name: 'fullName', label: 'Full name', placeholder: 'Alex Morgan', span: 2 },
  { name: 'line1', label: 'Street address', placeholder: '418 Alder Street', span: 2 },
  { name: 'line2', label: 'Apartment, suite (optional)', placeholder: 'Apt 3B', span: 2 },
  { name: 'city', label: 'City', placeholder: 'Portland' },
  { name: 'state', label: 'State / region', placeholder: 'OR' },
  { name: 'postalCode', label: 'Postal code', placeholder: '97205' },
  { name: 'country', label: 'Country', placeholder: 'United States' },
  { name: 'phone', label: 'Contact phone', placeholder: '+1 503 555 0142', span: 2 },
];

export function CheckoutPage() {
  const { user } = useAuth();
  const { cart, loading, refresh } = useCart();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      shippingAddress: {
        fullName: user?.name || '',
        line1: '',
        line2: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'United States',
        phone: user?.phone || '',
      },
      paymentMethod: 'card',
      note: '',
    },
  });

  const paymentMethod = watch('paymentMethod');
  const summary = cart.summary;

  const onSubmit = async (values) => {
    setSubmitting(true);
    setServerError('');
    try {
      const result = await ordersApi.checkout({
        shippingAddress: { ...values.shippingAddress, line2: values.shippingAddress.line2 || '' },
        paymentMethod: values.paymentMethod,
        note: values.note || '',
      });
      await refresh();
      toast.success(
        `${result.orders.length} order${result.orders.length === 1 ? '' : 's'} placed. The shops are on it.`,
      );
      navigate('/account/orders?placed=1');
    } catch (error) {
      const shown = applyApiErrors(error, setError);
      const message = getErrorMessage(error, 'We could not place your order. Please try again.');
      setServerError(message);
      if (!shown) toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !cart.items.length) {
    return <PageLoader label="Preparing checkout" />;
  }

  if (!cart.items.length) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-lg">
          <EmptyState
            icon={ShoppingBag}
            title="There’s nothing to check out yet"
            description="Add a few things to your cart and come back when you’re ready."
            action={
              <Link to="/products">
                <Button variant="dark" icon={ArrowRight}>
                  Find something good
                </Button>
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10 sm:py-12">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Checkout</p>
          <h1 className="mt-2 text-[34px] leading-none sm:text-[42px]">Where should it go?</h1>
        </div>
        <ol className="flex items-center gap-2 text-[10.5px] font-medium text-muted">
          <li>
            <Link to="/cart" className="hover:text-ink">
              Cart
            </Link>
          </li>
          <span>→</span>
          <li className="text-ink">Details</li>
          <span>→</span>
          <li>Done</li>
        </ol>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-[11px] font-bold text-paper">
                1
              </span>
              <h2 className="font-display text-xl">Shipping address</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {ADDRESS_FIELDS.map((field) => {
                const error = errors.shippingAddress?.[field.name]?.message;
                return (
                  <Field
                    key={field.name}
                    label={field.label}
                    required={field.name !== 'line2'}
                    error={error}
                    className={field.span === 2 ? 'col-span-2' : 'col-span-2 sm:col-span-1'}
                  >
                    <Input
                      {...register(`shippingAddress.${field.name}`)}
                      placeholder={field.placeholder}
                      invalid={Boolean(error)}
                      autoComplete={field.name === 'fullName' ? 'name' : 'street-address'}
                    />
                  </Field>
                );
              })}
            </div>
            <p className="mt-4 text-[10.5px] leading-relaxed text-muted">
              Order updates will be sent to <span className="font-medium text-ink">{user?.email}</span>.
            </p>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-[11px] font-bold text-paper">
                2
              </span>
              <h2 className="font-display text-xl">Payment</h2>
              <span className="ml-auto rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-amber-800">
                Demo only
              </span>
            </div>

            <div className="space-y-3">
              <label
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition',
                  paymentMethod === 'card'
                    ? 'border-brand-600 bg-brand-50/40 ring-1 ring-brand-600'
                    : 'border-line hover:border-ink/20',
                )}
              >
                <input
                  type="radio"
                  value="card"
                  {...register('paymentMethod')}
                  className="sr-only"
                />
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-ink shadow-sm">
                  <CreditCard className="h-4 w-4" />
                </span>
                <span className="flex-1">
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-[13px] font-semibold text-ink">Card payment</span>
                    {paymentMethod === 'card' && (
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-700 text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block text-[11px] leading-relaxed text-muted">
                    Simulated card ending in 4242. No payment details are collected and no money
                    moves.
                  </span>
                </span>
              </label>

              <label
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition',
                  paymentMethod === 'cod'
                    ? 'border-brand-600 bg-brand-50/40 ring-1 ring-brand-600'
                    : 'border-line hover:border-ink/20',
                )}
              >
                <input type="radio" value="cod" {...register('paymentMethod')} className="sr-only" />
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-ink shadow-sm">
                  <Banknote className="h-4 w-4" />
                </span>
                <span className="flex-1">
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-[13px] font-semibold text-ink">Cash on delivery</span>
                    {paymentMethod === 'cod' && (
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-700 text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block text-[11px] leading-relaxed text-muted">
                    Pay the shop when your order arrives. Payment stays marked as due until
                    delivery.
                  </span>
                </span>
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-[11px] font-bold text-paper">
                3
              </span>
              <h2 className="font-display text-xl">A note for the shops</h2>
              <span className="ml-auto text-[9.5px] text-muted">Optional</span>
            </div>
            <Field error={errors.note?.message}>
              <Textarea
                {...register('note')}
                rows={3}
                placeholder="Gift wrapping, a delivery note, anything useful…"
                className="min-h-24"
              />
            </Field>
          </section>

          {serverError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12px] text-rose-700">
              {serverError}
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-28">
          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="border-b border-line px-5 py-4">
              <h2 className="font-display text-xl text-ink">Your order</h2>
              <p className="mt-0.5 text-[10.5px] text-muted">
                From {cart.groups.length} {cart.groups.length === 1 ? 'shop' : 'shops'} ·{' '}
                {summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'}
              </p>
            </div>

            <div className="max-h-[300px] space-y-3 overflow-y-auto px-5 py-4">
              {cart.items.map((item) => (
                <div key={item.productId} className="flex items-center gap-3">
                  <div className="h-14 w-11 shrink-0 overflow-hidden rounded-lg border border-line bg-sand">
                    <ImageWithFallback src={item.image} alt={item.name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-[11.5px] font-semibold text-ink">{item.name}</p>
                    <p className="mt-0.5 text-[10px] text-muted">
                      {item.store.name} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-[11.5px] font-semibold tabular text-ink">
                    {formatCurrency(item.lineTotal)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-line bg-paper/50 px-5 py-4">
              <dl className="space-y-2 text-[12px]">
                <div className="flex justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="font-medium tabular text-ink">{formatCurrency(summary.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Shipping</dt>
                  <dd className="font-medium tabular text-ink">
                    {summary.shippingEstimate === 0 ? 'Free' : formatCurrency(summary.shippingEstimate)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Tax (8%)</dt>
                  <dd className="font-medium tabular text-ink">{formatCurrency(summary.taxEstimate)}</dd>
                </div>
                <div className="divider my-2.5" />
                <div className="flex items-baseline justify-between">
                  <dt className="font-display text-base text-ink">Total</dt>
                  <dd className="font-display text-xl tabular text-ink">
                    {formatCurrency(summary.totalEstimate)}
                  </dd>
                </div>
              </dl>

              <Button
                type="submit"
                variant="dark"
                size="lg"
                className="mt-4 w-full"
                loading={submitting}
              >
                {submitting ? 'Placing order…' : 'Place order'}
              </Button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[9.5px] leading-relaxed text-muted">
                <LockKeyhole className="h-3 w-3 shrink-0" />
                Demo checkout. Totals are recalculated by the server, per store.
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-line bg-paper/60 px-4 py-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
            <p className="text-[10px] leading-relaxed text-muted">
              Your order is split between shops automatically. Each store fulfills its own items
              and updates its own tracking.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
