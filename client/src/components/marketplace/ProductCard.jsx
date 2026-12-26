import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { getErrorMessage } from '../../lib/api';
import { formatCurrency } from '../../lib/format';
import { cn } from '../../lib/utils';
import { ImageWithFallback } from '../ui/ImageWithFallback';
import { RatingStars } from '../ui/RatingStars';

export function ProductCard({ product, className }) {
  const { user } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [adding, setAdding] = useState(false);

  const outOfStock = Number(product.stock) <= 0;
  const hasDiscount =
    product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price);
  const discount = hasDiscount
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const handleAdd = async () => {
    if (!user) {
      toast.error('Sign in to start your cart.');
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    if (user.role !== 'customer') {
      toast.error('Switch to a customer account to shop the marketplace.');
      return;
    }
    setAdding(true);
    try {
      await addItem(product.id, 1);
      toast.success(`${product.name} added to your cart.`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not add this item.'));
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className={cn('group flex flex-col', className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line/70 bg-sand">
        <Link to={`/products/${product.id}`} aria-label={product.name}>
          <ImageWithFallback
            src={product.images?.[0]}
            alt={product.name}
            fallbackLabel={product.category}
            imgClassName="transition duration-700 ease-out group-hover:scale-[1.045]"
          />
        </Link>

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-col items-start gap-1.5">
            {hasDiscount && (
              <span className="rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                {discount}% off
              </span>
            )}
            {outOfStock && (
              <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-paper">
                Sold out
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={adding || outOfStock}
          aria-label={`Add ${product.name} to cart`}
          className={cn(
            'absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full shadow-card transition duration-300',
            'bg-white text-ink hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:bg-white/80 disabled:text-muted',
            'sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100',
          )}
        >
          {adding ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" strokeWidth={2} />
          )}
        </button>
      </div>

      <div className="flex flex-1 flex-col pt-3">
        {product.store && (
          <Link
            to={`/stores/${product.store.slug}`}
            className="mb-1 line-clamp-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted transition hover:text-brand-700"
          >
            {product.store.name}
          </Link>
        )}
        <h3 className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-ink">
          <Link to={`/products/${product.id}`} className="transition hover:text-brand-800">
            {product.name}
          </Link>
        </h3>
        <div className="mt-2 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-semibold tabular text-ink">
              {formatCurrency(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-[11px] text-muted line-through tabular">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
          </div>
          {product.rating > 0 && (
            <RatingStars value={product.rating} showValue={false} size="xs" />
          )}
        </div>
      </div>
    </article>
  );
}
