import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { catalogApi, getErrorMessage } from '../../lib/api';
import { formatCurrency } from '../../lib/format';
import { cn } from '../../lib/utils';
import { ProductCard } from '../../components/marketplace/ProductCard';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button, buttonStyles } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { QuantityStepper } from '../../components/ui/QuantityStepper';
import { RatingStars } from '../../components/ui/RatingStars';
import { Skeleton } from '../../components/ui/Skeleton';

const TRUST = [
  { icon: Truck, title: 'Free over ₹2,500', text: 'Tracked shipping from each shop.' },
  { icon: RotateCcw, title: '30-day returns', text: 'Change of heart? Send it back.' },
  { icon: ShieldCheck, title: 'Secure checkout', text: 'Demo payments, real protections.' },
];

export function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { addItem, itemCount } = useCart();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setQuantity(1);
    setSelectedImage(0);
    catalogApi
      .product(id)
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
  }, [id]);

  const product = data?.product;
  const outOfStock = product ? Number(product.stock) <= 0 : false;
  const hasDiscount =
    product?.compareAtPrice && Number(product.compareAtPrice) > Number(product.price);
  const images = product?.images?.length ? product.images : [null];

  const handleAdd = async () => {
    if (!user) {
      toast.error('Sign in to add items to your cart.');
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    if (user.role !== 'customer') {
      toast.error('Use a customer account to shop the marketplace.');
      return;
    }
    setAdding(true);
    try {
      await addItem(product.id, quantity);
      toast.success(`${quantity > 1 ? `${quantity} × ` : ''}${product.name} added to your cart.`);
    } catch (addError) {
      toast.error(getErrorMessage(addError, 'Could not add this item.'));
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="container-page py-10">
        <div className="grid gap-10 lg:grid-cols-2">
          <Skeleton className="aspect-square w-full rounded-3xl" />
          <div className="space-y-4 pt-4">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-12 w-full rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container-page py-20">
        <EmptyState
          icon={ShoppingBag}
          title={error?.response?.status === 404 ? 'This product has moved on' : 'That didn’t load'}
          description="It may be sold out or no longer available. There are still plenty of good things to find."
          action={
            <Link to="/products">
              <Button variant="dark" size="sm" icon={ArrowLeft}>
                Back to the marketplace
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-page py-8 sm:py-10">
      <nav className="mb-7 flex flex-wrap items-center gap-1.5 text-[11px] text-muted" aria-label="Breadcrumb">
        <Link to="/" className="transition hover:text-ink">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link
          to={`/products?category=${encodeURIComponent(product.category)}`}
          className="transition hover:text-ink"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="max-w-[220px] truncate text-ink-soft">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
        <div>
          <div className="relative overflow-hidden rounded-3xl border border-line bg-sand">
            <ImageWithFallback
              src={images[selectedImage]}
              alt={product.name}
              className="aspect-square sm:aspect-[4/4.4]"
              fallbackLabel={product.category}
            />
            {hasDiscount && (
              <Badge className="absolute left-4 top-4 border-transparent bg-accent text-white">
                Save {formatCurrency(product.compareAtPrice - product.price)}
              </Badge>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
              {images.map((image, index) => (
                <button
                  key={image || index}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  className={cn(
                    'h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-sand transition',
                    selectedImage === index ? 'border-ink' : 'border-transparent opacity-70 hover:opacity-100',
                  )}
                  aria-label={`View image ${index + 1}`}
                >
                  <ImageWithFallback src={image} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          {product.store && (
            <Link
              to={`/stores/${product.store.slug}`}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-[10.5px] font-semibold text-ink-soft transition hover:border-ink/25 hover:text-ink"
            >
              <Avatar name={product.store.name} src={product.store.logo} size="xs" shape="square" />
              Sold by {product.store.name}
            </Link>
          )}

          <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
            {product.category}
          </p>
          <h1 className="mt-2 text-[32px] leading-[1.08] sm:text-[42px]">{product.name}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <RatingStars value={product.rating} count={product.reviewCount} />
            <span className="text-[11px] text-muted">·</span>
            <span className="text-[11px] text-muted">{product.soldCount || 0} sold</span>
            <span className="text-[11px] text-muted">·</span>
            <span className="text-[11px] font-medium text-ink-soft">SKU {product.sku}</span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-display text-[30px] leading-none text-ink tabular">
              {formatCurrency(product.price)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-sm text-muted line-through tabular">
                  {formatCurrency(product.compareAtPrice)}
                </span>
                <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-accent-dark">
                  {Math.round(
                    ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100,
                  )}
                  % off
                </span>
              </>
            )}
          </div>
          <p className="mt-1.5 text-[10.5px] text-muted">
            Taxes calculated at checkout. Shipping is free on orders over ₹2,500.
          </p>

          <p className="mt-6 text-[13.5px] leading-relaxed text-ink-soft/90">{product.description}</p>

          {product.highlights?.length > 0 && (
            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {product.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-2 text-[12px] text-ink-soft">
                  <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                  {highlight}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-7 rounded-2xl border border-line bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Availability
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[12.5px] font-medium text-ink">
                  <span
                    className={cn(
                      'h-2 w-2 rounded-full',
                      outOfStock ? 'bg-rose-500' : product.stock <= 5 ? 'bg-amber-500' : 'bg-emerald-500',
                    )}
                  />
                  {outOfStock
                    ? 'Out of stock'
                    : product.stock <= 5
                      ? `Low stock — only ${product.stock} left`
                      : 'In stock and ready to ship'}
                </p>
              </div>
              <QuantityStepper
                value={quantity}
                onChange={setQuantity}
                max={Math.max(1, product.stock)}
                disabled={outOfStock}
              />
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              {user && user.role !== 'customer' ? (
                <Button variant="secondary" className="flex-1" disabled>
                  Customer account required to purchase
                </Button>
              ) : (
                <Button
                  className="flex-1"
                  size="lg"
                  icon={ShoppingBag}
                  loading={adding}
                  disabled={outOfStock}
                  onClick={handleAdd}
                >
                  {outOfStock ? 'Sold out' : `Add to cart · ${formatCurrency(product.price * quantity)}`}
                </Button>
              )}
              {itemCount > 0 && (
                <Link
                  to="/cart"
                  className={buttonStyles({
                    variant: 'secondary',
                    size: 'lg',
                    className: 'justify-center',
                  })}
                >
                  View cart ({itemCount})
                </Link>
              )}
            </div>
            {!user && (
              <p className="mt-3 text-center text-[10.5px] text-muted">
                <Link to="/login" className="font-semibold text-brand-700 hover:underline">
                  Sign in
                </Link>{' '}
                to start a cart. New here?{' '}
                <Link to="/register" className="font-semibold text-brand-700 hover:underline">
                  Create an account
                </Link>
                .
              </p>
            )}
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2.5">
            {TRUST.map((item) => (
              <div key={item.title} className="rounded-xl border border-line bg-white/70 p-3">
                <item.icon className="h-4 w-4 text-brand-700" strokeWidth={1.7} />
                <p className="mt-2 text-[10.5px] font-semibold leading-tight text-ink">{item.title}</p>
                <p className="mt-0.5 hidden text-[9.5px] leading-snug text-muted sm:block">{item.text}</p>
              </div>
            ))}
          </div>

          {product.store && (
            <div className="mt-5 flex items-start gap-3.5 rounded-2xl border border-line bg-paper/70 p-4">
              <Avatar name={product.store.name} src={product.store.logo} size="md" shape="square" />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                  The shop behind it
                </p>
                <p className="mt-0.5 font-display text-[16px] text-ink">{product.store.name}</p>
                <Link
                  to={`/stores/${product.store.slug}`}
                  className="mt-1 inline-block text-[10.5px] font-semibold text-brand-700 hover:underline"
                >
                  Visit the storefront →
                </Link>
              </div>
              <RatingStars value={product.store.rating} showValue size="xs" className="shrink-0 pt-4" />
            </div>
          )}
        </div>
      </div>

      <section className="mt-16 border-t border-line pt-10">
        <div className="grid gap-8 lg:grid-cols-3">
          <div>
            <p className="eyebrow">The details</p>
            <h2 className="mt-2 font-display text-2xl">Made to be used.</h2>
          </div>
          <div className="lg:col-span-2">
            <p className="whitespace-pre-line text-[13px] leading-relaxed text-ink-soft/90">
              {product.description}
            </p>
            {product.tags?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-1.5">
                {product.tags.map((tag) => (
                  <Badge key={tag} className="border-line bg-paper capitalize">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {data.related?.length > 0 && (
        <section className="mt-16">
          <div className="mb-7 flex items-end justify-between">
            <div>
              <p className="eyebrow">Keep looking</p>
              <h2 className="mt-2 text-[28px]">You might also like.</h2>
            </div>
            <Link
              to={`/products?category=${encodeURIComponent(product.category)}`}
              className="hidden text-[11px] font-semibold text-brand-700 sm:block"
            >
              More in {product.category} →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4 md:gap-x-5">
            {data.related.map((related) => (
              <ProductCard key={related.id} product={related} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
