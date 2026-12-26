import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
} from 'lucide-react';
import { catalogApi } from '../../lib/api';
import { pluralize } from '../../lib/format';
import { ProductCard } from '../../components/marketplace/ProductCard';
import { StoreCard } from '../../components/marketplace/StoreCard';
import { CategoryIcon } from '../../components/ui/CategoryIcon';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { ProductGridSkeleton, Skeleton } from '../../components/ui/Skeleton';
import { buttonStyles } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';

const photo = (id, width = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

const HERO_IMAGE = photo('1616486338812-3dadae4b4ace', 1400);
const HERO_PRODUCT = photo('1610701596007-11502861dcfa', 400);
const ETHOS_IMAGE = photo('1526047932273-341f2a7631f9', 900);
const ETHOS_SMALL = photo('1441986300917-64674bd600d8', 600);

const VALUES = [
  { icon: Store, label: 'Curated independent shops' },
  { icon: ShieldCheck, label: 'Secure, simple checkout' },
  { icon: Truck, label: 'Tracked delivery' },
  { icon: Sparkles, label: 'Small-batch and considered' },
];

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="text-[28px] leading-tight sm:text-[36px]">{title}</h2>
        {description && <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{description}</p>}
      </div>
      {action && (
        <Link
          to={action.to}
          className="group inline-flex shrink-0 items-center gap-2 text-[12px] font-semibold text-ink transition hover:text-brand-700"
        >
          {action.label}
          <span className="grid h-8 w-8 place-items-center rounded-full border border-line bg-white transition group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      )}
    </div>
  );
}

export function HomePage() {
  const navigate = useNavigate();
  const [term, setTerm] = useState('');
  const [data, setData] = useState({ categories: [], products: [], stores: [], storeTotal: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [categories, products, stores] = await Promise.all([
        catalogApi.categories(),
        catalogApi.featuredProducts(8),
        catalogApi.stores({ limit: 3 }),
      ]);
      setData({
        categories,
        products,
        stores: stores.items,
        storeTotal: stores.meta.total,
      });
    } catch (loadError) {
      setError(loadError);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submitSearch = (event) => {
    event.preventDefault();
    const query = term.trim();
    navigate(query ? `/products?q=${encodeURIComponent(query)}` : '/products');
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 -top-32 h-[560px] w-[560px] rounded-full bg-brand-100/50 blur-3xl" />
        <div className="container-page relative grid items-center gap-12 pb-16 pt-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:pb-24 lg:pt-16">
          <div className="animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-line bg-white/70 px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ink-soft shadow-sm">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-600" />
              </span>
              A marketplace for independent shops
            </div>

            <h1 className="mt-6 max-w-[12ch] text-balance text-[46px] leading-[0.95] tracking-[-0.03em] sm:text-[62px] xl:text-[72px]">
              Good things,
              <br />
              <em className="font-normal text-brand-700">made by people</em>
              <br />
              you can name.
            </h1>

            <p className="mt-6 max-w-md text-[14.5px] leading-relaxed text-ink-soft/85">
              Considered homeware, small-batch coffee and quiet wardrobe staples — gathered
              from independent shops and sent to you directly.
            </p>

            <form
              onSubmit={submitSearch}
              className="mt-7 flex max-w-[470px] items-center gap-2 rounded-full border border-line bg-white p-1.5 pl-4 shadow-sm transition focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-500/10"
            >
              <Search className="h-4 w-4 shrink-0 text-muted/70" />
              <input
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Try “ceramic vase” or “whole bean”"
                className="min-w-0 flex-1 bg-transparent py-2 text-[13px] text-ink outline-none placeholder:text-muted/55"
                aria-label="Search the marketplace"
              />
              <button
                type="submit"
                className={buttonStyles({ size: 'sm', variant: 'dark', className: 'shrink-0' })}
              >
                Search
              </button>
            </form>

            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2.5">
                  {data.stores.length > 0 ? (
                    data.stores.map((store) => (
                      <span
                        key={store.id}
                        className="grid h-8 w-8 place-items-center rounded-full border-2 border-canvas bg-brand-100 text-[9px] font-bold uppercase text-brand-800"
                        title={store.name}
                      >
                        {store.name
                          .split(' ')
                          .map((word) => word[0])
                          .slice(0, 2)
                          .join('')}
                      </span>
                    ))
                  ) : (
                    [0, 1, 2].map((item) => (
                      <span
                        key={item}
                        className="h-8 w-8 rounded-full border-2 border-canvas bg-sand"
                      />
                    ))
                  )}
                </div>
                <p className="text-[11.5px] leading-tight text-muted">
                  <span className="font-semibold text-ink">
                    {data.storeTotal || '5'} independent shops
                  </span>
                  <br />
                  and the people behind them
                </p>
              </div>
              <Link
                to="/register?role=merchant"
                className="group inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-soft transition hover:text-ink"
              >
                Open your own shop
                <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* Hero composition */}
          <div className="relative mx-auto w-full max-w-[500px] animate-fade-up [animation-delay:120ms] lg:max-w-none">
            <div className="absolute -left-4 top-6 h-[70%] w-[78%] rounded-[2.5rem] bg-accent-soft/80" />
            <div className="absolute -right-5 bottom-16 h-40 w-40 rounded-full border-[20px] border-brand-200/50" />

            <div className="relative ml-auto w-[90%] overflow-hidden rounded-[2rem] border border-line/70 bg-sand shadow-lift">
              <ImageWithFallback
                src={HERO_IMAGE}
                alt="A considered living room with ceramics and warm linens"
                className="aspect-[4/5]"
                imgClassName="transition duration-[1.2s] hover:scale-[1.03]"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink/35 to-transparent" />
              <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-ink backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                The slow edit
              </span>
            </div>

            <div className="absolute -left-2 bottom-10 w-[62%] max-w-[245px] rounded-2xl border border-line bg-white/95 p-2.5 shadow-lift backdrop-blur sm:-left-3">
              <div className="flex items-center gap-3">
                <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                  <ImageWithFallback src={HERO_PRODUCT} alt="Hand-thrown ceramic vase" />
                </div>
                <div className="min-w-0">
                  <p className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-muted">
                    Linen &amp; Loom
                  </p>
                  <p className="mt-1 truncate font-display text-[13.5px] leading-tight text-ink">
                    Hand-thrown vase
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-ink-soft">₹64.00</p>
                </div>
                <span className="ml-auto grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-paper">
                  <ArrowUpRight className="h-3 w-3" />
                </span>
              </div>
            </div>

            <div className="absolute -right-1 top-10 hidden rounded-2xl border border-line bg-white px-4 py-3 shadow-card sm:block">
              <p className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-muted">
                New this week
              </p>
              <p className="mt-1 font-display text-sm text-ink">Small-batch homeware</p>
              <Link
                to="/products?category=Home%20%26%20Living"
                className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-brand-700"
              >
                Take a look
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>

        <div className="border-y border-line bg-white/50">
          <div className="container-page grid grid-cols-2 divide-line sm:grid-cols-4 sm:divide-x">
            {VALUES.map((value) => (
              <div key={value.label} className="flex items-center gap-2.5 py-4 sm:justify-center">
                <value.icon className="h-4 w-4 text-brand-700" strokeWidth={1.7} />
                <span className="text-[10.5px] font-medium text-ink-soft">{value.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {error && (
        <div className="container-page mt-6">
          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900 sm:flex-row sm:items-center">
            <p>We couldn’t load the marketplace just now. Check that the API is running.</p>
            <button
              type="button"
              onClick={load}
              className="shrink-0 rounded-full border border-amber-300 bg-white px-4 py-1.5 text-xs font-semibold"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Categories */}
      <section className="container-page pt-16">
        <SectionHeading
          eyebrow="Browse the marketplace"
          title="Shop by room, ritual or obsession."
          action={{ to: '/products', label: 'All products' }}
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {(loading ? Array.from({ length: 8 }) : data.categories).map((category, index) =>
            loading ? (
              <Skeleton key={index} className="h-[132px] rounded-2xl" />
            ) : (
              <Link
                key={category.id}
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="group flex flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-white px-3 py-6 text-center transition duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-card"
              >
                <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white">
                  <CategoryIcon category={category.name} icon={category.icon} />
                </span>
                <span className="text-[11.5px] font-semibold leading-tight text-ink">
                  {category.name}
                </span>
                <span className="text-[9.5px] text-muted">
                  {pluralize(category.productCount, 'item')}
                </span>
              </Link>
            ),
          )}
        </div>
      </section>

      {/* Featured stores */}
      <section className="container-page pt-20">
        <SectionHeading
          eyebrow="The shopkeepers"
          title="Meet a few of the makers."
          description="Small teams, clear points of view, and things made with a little more care."
          action={{ to: '/stores', label: 'All stores' }}
        />
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="h-[340px] rounded-2xl" />
            ))}
          </div>
        ) : data.stores.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.stores.map((store) => (
              <StoreCard key={store.id} store={store} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Store}
            title="The shops are setting up"
            description="New storefronts will appear here as soon as they open."
          />
        )}
      </section>

      {/* Products */}
      <section className="container-page pt-20">
        <SectionHeading
          eyebrow="Most loved"
          title="Things people keep coming back for."
          action={{ to: '/products?sort=popular', label: 'Shop bestsellers' }}
        />
        {loading ? (
          <ProductGridSkeleton count={8} className="md:grid-cols-4" />
        ) : data.products.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4 md:gap-x-5">
            {data.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No products yet"
            description="Once merchants publish their first products, they will show up here."
          />
        )}
      </section>

      {/* Merchant callout */}
      <section className="container-page pt-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-900 px-6 py-12 text-paper sm:px-10 lg:px-14 lg:py-16">
          <div className="pointer-events-none absolute inset-0 grain opacity-30" />
          <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full border-[42px] border-white/[0.04]" />
          <div className="relative grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-300">
                For independent sellers
              </p>
              <h2 className="mt-4 max-w-lg text-balance text-[34px] leading-[1.05] text-paper sm:text-[44px]">
                Your shop deserves a beautiful home.
              </h2>
              <p className="mt-4 max-w-md text-[13.5px] leading-relaxed text-paper/65">
                Set up a storefront in minutes, add your products, and manage orders from one
                calm dashboard. No code, no fuss.
              </p>
              <ul className="mt-6 space-y-2.5">
                {[
                  'A distinct storefront that feels like yours',
                  'Products, inventory and order tools in one place',
                  'Sales and customer insights as you grow',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[12.5px] text-paper/75">
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand-700 text-brand-200">
                      <Check className="h-2.5 w-2.5" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/register?role=merchant"
                  className={buttonStyles({ variant: 'light', size: 'md' })}
                >
                  Open your store
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-semibold text-paper/70 transition hover:text-paper"
                >
                  Merchant sign in
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="relative mx-auto h-[300px] w-full max-w-[420px] sm:h-[340px]">
              <div className="absolute left-0 top-6 h-[78%] w-[62%] overflow-hidden rounded-2xl border border-white/10 shadow-lift">
                <ImageWithFallback src={ETHOS_IMAGE} alt="A potter shaping clay in a studio" />
              </div>
              <div className="absolute bottom-0 right-0 h-[58%] w-[54%] overflow-hidden rounded-2xl border-4 border-brand-900 shadow-lift">
                <ImageWithFallback src={ETHOS_SMALL} alt="The inside of an independent shop" />
              </div>
              <div className="absolute right-2 top-0 rounded-xl bg-white px-3.5 py-2.5 text-ink shadow-lift">
                <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-muted">
                  Marketplace
                </p>
                <p className="mt-1 font-display text-lg leading-none">
                  {data.storeTotal || 5} shops
                </p>
                <p className="mt-1 text-[9px] text-muted">
                  {pluralize(data.products.length ? data.products.length : 0, 'new arrival')} this
                  week
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Closing note */}
      <section className="container-page pt-20">
        <div className="mx-auto max-w-2xl text-center">
          <CategoryIcon category="Home & Living" icon="sparkles" className="mx-auto h-5 w-5 text-accent" />
          <h2 className="mt-4 text-balance text-[26px] leading-tight sm:text-[32px]">
            Buy less, choose well, keep it longer.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Every shop on Storeify is independent. Every order goes directly to the person who
            made it.
          </p>
          <Link
            to="/stores"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-[12px] font-semibold text-ink transition hover:border-ink/25 hover:shadow-sm"
          >
            Meet the shopkeepers
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
