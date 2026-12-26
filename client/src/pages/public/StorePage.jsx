import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Search, Store } from 'lucide-react';
import { catalogApi } from '../../lib/api';
import { SORT_OPTIONS } from '../../lib/constants';
import { formatDate, pluralize } from '../../lib/format';
import { ProductCard } from '../../components/marketplace/ProductCard';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { RatingStars } from '../../components/ui/RatingStars';
import { ProductGridSkeleton, Skeleton } from '../../components/ui/Skeleton';
import { Select } from '../../components/ui/Form';
import { cn } from '../../lib/utils';

const SORTERS = {
  popular: (a, b) => b.soldCount - a.soldCount,
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
};

export function StorePage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [term, setTerm] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('popular');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    catalogApi
      .storefront(slug)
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
  }, [slug]);

  const store = data?.store;
  const products = data?.products || [];

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category))].sort(),
    [products],
  );

  const filtered = useMemo(() => {
    const search = term.toLowerCase().trim();
    return products
      .filter(
        (product) =>
          (!category || product.category === category) &&
          (!search ||
            product.name.toLowerCase().includes(search) ||
            product.description.toLowerCase().includes(search)),
      )
      .sort(SORTERS[sort] || SORTERS.popular);
  }, [products, category, term, sort]);

  if (loading) {
    return (
      <div className="container-page py-10">
        <Skeleton className="aspect-[16/6] w-full rounded-3xl" />
        <div className="mx-4 -mt-16 rounded-2xl border border-line bg-white p-7 sm:mx-8">
          <div className="flex gap-5">
            <Skeleton className="h-20 w-20 rounded-2xl" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-7 w-56" />
              <Skeleton className="h-4 w-80" />
              <Skeleton className="h-3 w-40" />
            </div>
          </div>
        </div>
        <div className="mt-12">
          <ProductGridSkeleton count={8} className="md:grid-cols-4" />
        </div>
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="container-page py-20">
        <EmptyState
          icon={Store}
          title={error?.response?.status === 404 ? 'This shop isn’t open' : 'The shop is taking a moment'}
          description={
            error?.response?.status === 404
              ? 'The store may have closed, or the link may be out of date. There are plenty of others to meet.'
              : 'We couldn’t load this storefront. Check the API connection and try again.'
          }
          action={
            <Link to="/stores" className="inline-flex items-center gap-2">
              <Button variant="dark" size="sm" icon={ArrowLeft}>
                Back to all stores
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <section className="container-page pt-8">
        <Link
          to="/stores"
          className="mb-5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted transition hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All stores
        </Link>

        <div className="relative overflow-hidden rounded-[2rem] border border-line bg-sand">
          <ImageWithFallback
            src={store.banner}
            alt={`${store.name} banner`}
            className="aspect-[16/7] sm:aspect-[16/5]"
            fallbackLabel={store.name}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/5 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7">
            <span className="rounded-full bg-white/90 px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.15em] text-ink backdrop-blur">
              {store.category}
            </span>
            <span className="hidden items-center gap-1.5 text-[10px] font-medium text-white/80 sm:inline-flex">
              <MapPin className="h-3 w-3" />
              {[store.address?.city, store.address?.state].filter(Boolean).join(', ') || 'Independent'}
            </span>
          </div>
        </div>

        <div className="relative z-10 mx-3 -mt-16 rounded-2xl border border-line bg-white p-5 shadow-card sm:mx-8 sm:p-7">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex gap-4">
              <Avatar
                name={store.name}
                src={store.logo}
                size="xl"
                shape="square"
                className="ring-4 ring-white"
              />
              <div className="min-w-0 pt-1">
                <h1 className="text-[28px] leading-tight sm:text-[34px]">{store.name}</h1>
                <p className="mt-1 font-display text-[15px] italic text-muted">{store.tagline}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <RatingStars value={store.rating} count={store.reviewCount} />
                  <span className="text-[11px] text-muted">
                    By {store.ownerName} · since {formatDate(store.createdAt, { month: undefined, day: undefined })}
                  </span>
                  <span className="rounded-full border border-line bg-paper px-2.5 py-1 text-[10px] font-semibold text-ink-soft">
                    {pluralize(store.productCount, 'item')}
                  </span>
                </div>
              </div>
            </div>
            <p className="max-w-md text-[12.5px] leading-relaxed text-muted lg:pt-1">
              {store.description}
            </p>
          </div>
        </div>
      </section>

      <section className="container-page mt-12">
        <div className="flex flex-col gap-4 border-b border-line pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow">The collection</p>
            <h2 className="mt-2 font-display text-[26px] text-ink">From the studio</h2>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted/70" />
              <input
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Search this store"
                className="input-base h-10 w-full pl-9 text-xs sm:w-56"
              />
            </div>
            <Select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="h-10 py-1.5 text-xs sm:w-40"
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              {categories.map((entry) => (
                <option key={entry} value={entry}>
                  {entry}
                </option>
              ))}
            </Select>
            <Select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="h-10 py-1.5 text-xs sm:w-44"
              aria-label="Sort products"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <p className="mt-4 text-[11px] text-muted">
          {filtered.length === products.length
            ? `${pluralize(products.length, 'item')} in this shop`
            : `${filtered.length} of ${products.length} items`}
        </p>

        <div className="mt-6">
          {filtered.length === 0 ? (
            <EmptyState
              title="Nothing in this corner"
              description="Try a different search or clear the filters to see the whole collection."
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setTerm('');
                    setCategory('');
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <div
              className={cn(
                'grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4',
              )}
            >
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="container-page mt-16">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-white px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-lg text-ink">Questions about an order?</p>
            <p className="mt-1 text-[12px] text-muted">
              This shop handles its own fulfillment. Reach out at{' '}
              <a className="font-medium text-brand-700" href={`mailto:${store.email}`}>
                {store.email}
              </a>
              .
            </p>
          </div>
          <Link to="/products" className="text-[11.5px] font-semibold text-brand-700">
            Keep browsing the marketplace →
          </Link>
        </div>
      </section>
    </div>
  );
}
