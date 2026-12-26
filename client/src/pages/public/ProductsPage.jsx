import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { catalogApi } from '../../lib/api';
import { SORT_OPTIONS } from '../../lib/constants';
import { formatNumber } from '../../lib/format';
import { cn } from '../../lib/utils';
import { ProductCard } from '../../components/marketplace/ProductCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { SearchInput } from '../../components/ui/SearchInput';
import { Select } from '../../components/ui/Form';
import { Pagination } from '../../components/ui/Pagination';
import { ProductGridSkeleton, Skeleton } from '../../components/ui/Skeleton';
import { Button } from '../../components/ui/Button';

function FilterGroup({ title, children }) {
  return (
    <div className="border-b border-line pb-5 last:border-0 last:pb-0">
      <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-ink">{title}</p>
      {children}
    </div>
  );
}

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const storeId = searchParams.get('storeId') || '';
  const sort = searchParams.get('sort') || 'popular';
  const page = Number(searchParams.get('page')) || 1;
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  const [searchTerm, setSearchTerm] = useState(q);
  const [minInput, setMinInput] = useState(minPrice);
  const [maxInput, setMaxInput] = useState(maxPrice);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [stores, setStores] = useState([]);
  const [results, setResults] = useState({ items: [], meta: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setSearchTerm(q);
    setMinInput(minPrice);
    setMaxInput(maxPrice);
  }, [q, minPrice, maxPrice]);

  useEffect(() => {
    let active = true;
    Promise.all([catalogApi.categories(), catalogApi.stores({ limit: 48 })])
      .then(([categoryData, storeData]) => {
        if (!active) return;
        setCategories(categoryData);
        setStores(storeData.items);
      })
      .catch(() => {
        // Filters remain usable even if these supporting requests fail.
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    catalogApi
      .products({
        q,
        category,
        storeId,
        sort,
        page,
        minPrice,
        maxPrice,
        limit: 12,
      })
      .then((data) => {
        if (active) setResults(data);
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
  }, [q, category, storeId, sort, page, minPrice, maxPrice, reloadKey]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined) next.delete(key);
      else next.set(key, String(value));
    });
    if (!('page' in updates)) next.delete('page');
    setSearchParams(next);
  };

  const clearAll = () => {
    setSearchTerm('');
    setMinInput('');
    setMaxInput('');
    setSearchParams({});
  };

  const submitSearch = (event) => {
    event.preventDefault();
    updateParams({ q: searchTerm.trim() });
  };

  const applyPrice = (event) => {
    event.preventDefault();
    updateParams({ minPrice: minInput, maxPrice: maxInput });
  };

  const goToPage = (nextPage) => {
    updateParams({ page: nextPage > 1 ? nextPage : '' });
    window.scrollTo({ top: 160, behavior: 'smooth' });
  };

  const activeFilterCount = [category, storeId, minPrice, maxPrice].filter(Boolean).length;
  const title = q ? `Results for “${q}”` : category || 'All products';

  const filterContent = useMemo(
    () => (
      <div className="space-y-5">
        <FilterGroup title="Categories">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => updateParams({ category: '' })}
              className={cn(
                'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12px] transition',
                !category ? 'bg-brand-50 font-semibold text-brand-800' : 'text-ink-soft hover:bg-paper',
              )}
            >
              All categories
            </button>
            {categories.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => updateParams({ category: entry.name })}
                className={cn(
                  'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12px] transition',
                  category === entry.name
                    ? 'bg-brand-50 font-semibold text-brand-800'
                    : 'text-ink-soft hover:bg-paper',
                )}
              >
                <span>{entry.name}</span>
                <span className="text-[10px] tabular text-muted">{entry.productCount}</span>
              </button>
            ))}
          </div>
        </FilterGroup>

        <FilterGroup title="Price">
          <form onSubmit={applyPrice} className="space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-muted">₹</span>
                <input
                  type="number"
                  min="0"
                  value={minInput}
                  onChange={(event) => setMinInput(event.target.value)}
                  placeholder="Min"
                  className="input-base h-9 py-1 pl-6 text-xs"
                  aria-label="Minimum price"
                />
              </div>
              <span className="text-muted">–</span>
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-muted">₹</span>
                <input
                  type="number"
                  min="0"
                  value={maxInput}
                  onChange={(event) => setMaxInput(event.target.value)}
                  placeholder="Max"
                  className="input-base h-9 py-1 pl-6 text-xs"
                  aria-label="Maximum price"
                />
              </div>
            </div>
            <button
              type="submit"
              className="h-8 w-full rounded-full border border-line bg-white text-[11px] font-semibold text-ink-soft transition hover:border-ink/25 hover:text-ink"
            >
              Apply price
            </button>
          </form>
        </FilterGroup>

        <FilterGroup title="Store">
          <Select
            value={storeId}
            onChange={(event) => updateParams({ storeId: event.target.value })}
            className="h-9 py-1 text-xs"
            aria-label="Filter by store"
          >
            <option value="">All independent stores</option>
            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </Select>
        </FilterGroup>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-700"
          >
            <X className="h-3.5 w-3.5" />
            Clear filters
          </button>
        )}
      </div>
    ),
    [categories, category, storeId, minInput, maxInput, activeFilterCount, stores],
  );

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="max-w-2xl">
        <p className="eyebrow">The marketplace</p>
        <h1 className="mt-3 text-[38px] leading-[1.02] sm:text-[50px]">Things worth keeping.</h1>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
          A living catalog of useful, beautiful objects from independent shops. Filter by what
          you love, or just have a wander.
        </p>
      </div>

      <form onSubmit={submitSearch} className="mt-7 flex max-w-2xl flex-col gap-2 sm:flex-row">
        <SearchInput
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search products, materials, shops…"
          className="flex-1"
        />
        <Button type="submit" size="md" variant="dark" className="shrink-0">
          Search
        </Button>
      </form>

      <div className="mt-10 grid gap-8 lg:grid-cols-[224px_1fr] lg:gap-10">
        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <div className="mb-5 flex items-center justify-between">
              <p className="font-display text-lg text-ink">Filters</p>
              {activeFilterCount > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1.5 text-[10px] font-bold text-paper">
                  {activeFilterCount}
                </span>
              )}
            </div>
            {filterContent}
          </div>
        </aside>

        <div>
          <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-[24px] leading-tight text-ink">{title}</h2>
              <p className="mt-1 text-[11px] text-muted">
                {loading ? 'Loading products…' : `${formatNumber(results.meta?.total || 0)} products`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFiltersOpen((open) => !open)}
                className={cn(
                  'inline-flex h-10 items-center gap-2 rounded-full border bg-white px-4 text-[12px] font-semibold transition lg:hidden',
                  filtersOpen ? 'border-ink text-ink' : 'border-line text-ink-soft',
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[9px] text-paper">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <Select
                value={sort}
                onChange={(event) => updateParams({ sort: event.target.value })}
                className="h-10 w-auto min-w-[160px] py-1.5 text-xs"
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

          {filtersOpen && (
            <div className="mt-5 rounded-2xl border border-line bg-white p-5 lg:hidden">{filterContent}</div>
          )}

          <div className="mt-7">
            {error ? (
              <EmptyState
                title="We hit a small snag"
                description="The catalog could not be loaded. Check the API connection and try again."
                action={
                  <Button variant="secondary" size="sm" onClick={() => setReloadKey((key) => key + 1)}>
                    Try again
                  </Button>
                }
              />
            ) : loading ? (
              <ProductGridSkeleton count={9} className="lg:grid-cols-3" />
            ) : results.items.length === 0 ? (
              <EmptyState
                title="Nothing matched that"
                description="Try a broader search, a different category, or clear your filters to see everything."
                action={
                  <Button variant="secondary" size="sm" onClick={clearAll}>
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-2 md:gap-x-5 lg:grid-cols-3">
                  {results.items.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
                <Pagination
                  className="mt-12"
                  page={results.meta?.page || 1}
                  totalPages={results.meta?.totalPages || 1}
                  total={results.meta?.total}
                  limit={results.meta?.limit}
                  onChange={goToPage}
                />
              </>
            )}
          </div>
        </div>
      </div>

      <p className="mt-16 text-center text-[11px] text-muted">
        Looking for a particular shop?{' '}
        <Link to="/stores" className="font-semibold text-brand-700 underline-offset-2 hover:underline">
          Browse all independent stores
        </Link>
      </p>
    </div>
  );
}
