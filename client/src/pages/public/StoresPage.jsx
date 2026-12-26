import { useEffect, useState } from 'react';
import { Store } from 'lucide-react';
import { catalogApi } from '../../lib/api';
import { STORE_CATEGORIES } from '../../lib/constants';
import { formatNumber } from '../../lib/format';
import { cn } from '../../lib/utils';
import { StoreCard } from '../../components/marketplace/StoreCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { SearchInput } from '../../components/ui/SearchInput';
import { Button } from '../../components/ui/Button';
import { Pagination } from '../../components/ui/Pagination';
import { Skeleton } from '../../components/ui/Skeleton';

export function StoresPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], meta: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    catalogApi
      .stores({ search: query, category, page, limit: 9 })
      .then((result) => {
        if (!active) return;
        setData(result);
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
  }, [query, category, page, reloadKey]);

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQuery(searchTerm.trim());
  };

  const chooseCategory = (value) => {
    setCategory(value);
    setPage(1);
  };

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:items-end">
        <div>
          <p className="eyebrow">The shopkeepers</p>
          <h1 className="mt-3 max-w-2xl text-[38px] leading-[1.02] sm:text-[52px]">
            Small shops, with a point of view.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
            Meet the people making useful, beautiful things. Every store is run independently —
            your order goes straight to their studio.
          </p>
        </div>
        <form onSubmit={submitSearch} className="flex gap-2">
          <SearchInput
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search stores…"
            className="flex-1"
          />
          <Button type="submit" variant="dark" size="md">
            Search
          </Button>
        </form>
      </div>

      <div className="mt-9 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {['', ...STORE_CATEGORIES].map((entry) => (
          <button
            key={entry || 'all'}
            type="button"
            onClick={() => chooseCategory(entry)}
            className={cn(
              'shrink-0 rounded-full border px-4 py-2 text-[11.5px] font-semibold transition',
              category === entry
                ? 'border-ink bg-ink text-paper'
                : 'border-line bg-white text-ink-soft hover:border-ink/25 hover:text-ink',
            )}
          >
            {entry || 'All stores'}
          </button>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <p className="text-[11px] text-muted">
          {loading ? 'Finding shops…' : `${formatNumber(data.meta?.total || 0)} independent stores`}
          {query && !loading ? ` matching “${query}”` : ''}
        </p>
      </div>

      <div className="mt-6">
        {error ? (
          <EmptyState
            icon={Store}
            title="The directory is taking a moment"
            description="We couldn’t load the store list. Check the API connection and try again."
            action={
              <Button variant="secondary" size="sm" onClick={() => setReloadKey((key) => key + 1)}>
                Try again
              </Button>
            }
          />
        ) : loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-[340px] rounded-2xl" />
            ))}
          </div>
        ) : data.items.length === 0 ? (
          <EmptyState
            icon={Store}
            title="No shops found"
            description="Try another search or browse every category."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearchTerm('');
                  setQuery('');
                  setCategory('');
                  setPage(1);
                }}
              >
                Show all stores
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((store) => (
                <StoreCard key={store.id} store={store} />
              ))}
            </div>
            <Pagination
              className="mt-12"
              page={data.meta?.page || 1}
              totalPages={data.meta?.totalPages || 1}
              total={data.meta?.total}
              limit={data.meta?.limit}
              onChange={(nextPage) => {
                setPage(nextPage);
                window.scrollTo({ top: 260, behavior: 'smooth' });
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
