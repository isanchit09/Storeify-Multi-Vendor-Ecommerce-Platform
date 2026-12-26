import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ban, ExternalLink, RotateCcw, Search, Store } from 'lucide-react';
import { toast } from 'sonner';
import { adminApi, getErrorMessage } from '../../lib/api';
import { STORE_STATUS_STYLES } from '../../lib/constants';
import { formatCurrency, formatDate } from '../../lib/format';
import { cn } from '../../lib/utils';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { Select, Textarea } from '../../components/ui/Form';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { Pagination } from '../../components/ui/Pagination';
import { TableSkeleton } from '../../components/ui/Skeleton';

export function AdminStoresPage() {
  const [status, setStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], meta: null, counts: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [target, setTarget] = useState(null);
  const [reason, setReason] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    adminApi
      .stores({ status, q: query, page, limit: 10 })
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
  }, [status, query, page, reloadKey]);

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQuery(searchTerm.trim());
  };

  const nextStatus = target?.status === 'active' ? 'suspended' : 'active';
  const suspending = nextStatus === 'suspended';

  const applyStatus = async () => {
    if (!target) return;
    setUpdating(true);
    try {
      await adminApi.updateStoreStatus(target.id, {
        status: nextStatus,
        reason: reason || '',
      });
      toast.success(
        nextStatus === 'suspended' ? `${target.name} is now hidden from shoppers.` : `${target.name} is live again.`,
      );
      setTarget(null);
      setReason('');
      setReloadKey((key) => key + 1);
    } catch (updateError) {
      toast.error(getErrorMessage(updateError, 'Could not update this store.'));
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Marketplace</p>
          <h1 className="mt-2 text-[28px] leading-tight text-ink sm:text-[32px]">Stores</h1>
          <p className="mt-1.5 text-[12px] text-muted">
            {data.counts?.all ?? '—'} stores · {data.counts?.active ?? 0} active ·{' '}
            {data.counts?.suspended ?? 0} suspended
          </p>
        </div>
        <Select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="h-10 py-1.5 text-xs sm:w-40"
          aria-label="Filter by store status"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </Select>
      </div>

      <form onSubmit={submitSearch} className="relative mt-5 max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted/70" />
        <input
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search stores, owners or taglines…"
          className="input-base h-10 pl-9 text-xs"
        />
      </form>

      <div className="mt-5">
        {error ? (
          <EmptyState
            icon={Store}
            title="Couldn’t load stores"
            description="Something went wrong talking to the API. Please try again."
            action={
              <Button variant="secondary" size="sm" onClick={() => setReloadKey((key) => key + 1)}>
                Try again
              </Button>
            }
          />
        ) : loading ? (
          <TableSkeleton rows={6} />
        ) : data.items.length === 0 ? (
          <EmptyState
            icon={Store}
            title="No stores match that"
            description="Try a different status or search term."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setStatus('');
                  setSearchTerm('');
                  setQuery('');
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <>
            <div className="table-shell overflow-x-auto">
              <table className="table-base min-w-[1000px]">
                <thead>
                  <tr>
                    <th>Store</th>
                    <th>Owner</th>
                    <th>Products</th>
                    <th>Orders</th>
                    <th>Revenue</th>
                    <th>Rating</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((store) => (
                    <tr key={store.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-line bg-sand">
                            <ImageWithFallback src={store.banner} alt={store.name} fallbackLabel={store.category} />
                          </div>
                          <div className="min-w-0">
                            <Link
                              to={`/stores/${store.slug}`}
                              className="flex items-center gap-1 text-[12px] font-semibold text-ink hover:text-brand-700"
                            >
                              {store.name}
                              <ExternalLink className="h-2.5 w-2.5 text-muted" />
                            </Link>
                            <p className="mt-0.5 text-[10px] text-muted">
                              {store.category} · since {formatDate(store.createdAt)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <Avatar name={store.owner?.name} size="xs" tone="sand" />
                          <div>
                            <p className="text-[11px] font-medium text-ink">{store.owner?.name || '—'}</p>
                            <p className="text-[9.5px] text-muted">{store.owner?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="text-[11.5px] tabular text-ink-soft">{store.productCount}</td>
                      <td className="text-[11.5px] tabular text-ink-soft">{store.ordersCount}</td>
                      <td className="text-[11.5px] font-semibold tabular text-ink">
                        {formatCurrency(store.revenue)}
                      </td>
                      <td className="text-[11.5px] tabular text-ink-soft">
                        {store.rating ? store.rating.toFixed(1) : '—'}
                      </td>
                      <td>
                        <Badge className={STORE_STATUS_STYLES[store.status] || ''}>{store.status}</Badge>
                      </td>
                      <td>
                        <div className="flex justify-end">
                          {store.status !== 'active' ? (
                            <button
                              type="button"
                              onClick={() => {
                                setTarget(store);
                                setReason('');
                              }}
                              className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 px-2.5 py-1.5 text-[10px] font-semibold text-brand-700 transition hover:bg-brand-50"
                            >
                              <RotateCcw className="h-3 w-3" />
                              Activate
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setTarget(store);
                                setReason('');
                              }}
                              className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1.5 text-[10px] font-semibold text-muted transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Ban className="h-3 w-3" />
                              Suspend
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              className="mt-6"
              page={data.meta?.page || 1}
              totalPages={data.meta?.totalPages || 1}
              total={data.meta?.total}
              limit={data.meta?.limit}
              onChange={setPage}
            />
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => {
          setTarget(null);
          setReason('');
        }}
        onConfirm={applyStatus}
        title={suspending ? `Suspend ${target?.name}?` : `Activate ${target?.name}?`}
        description={
          suspending
            ? 'The storefront and all of its products will be hidden from shoppers immediately. Existing orders stay intact.'
            : 'The storefront becomes visible again with all active products. The merchant’s account status is managed separately.'
        }
        confirmLabel={suspending ? 'Suspend store' : 'Activate store'}
        loading={updating}
        tone={suspending ? 'danger' : 'primary'}
      >
        {suspending ? (
          <div className="w-full">
            <p className="text-[12px] leading-relaxed text-ink-soft">
              Add an optional internal note for the moderation record.
            </p>
            <Textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Pending tax information, counterfeit report…"
              className="mt-3 min-h-20 text-xs"
              maxLength={300}
            />
          </div>
        ) : (
          <p className="text-[12px] leading-relaxed text-ink-soft">
            Shoppers will be able to browse and order from this store again. Active products appear
            automatically.
          </p>
        )}
      </ConfirmDialog>
    </div>
  );
}
