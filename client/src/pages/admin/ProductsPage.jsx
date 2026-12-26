import { useEffect, useState } from 'react';
import { Package, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { adminApi, getErrorMessage } from '../../lib/api';
import { PRODUCT_STATUS_STYLES, STORE_STATUS_STYLES } from '../../lib/constants';
import { formatCurrency, formatDate } from '../../lib/format';
import { cn } from '../../lib/utils';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { Select } from '../../components/ui/Form';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { Pagination } from '../../components/ui/Pagination';
import { TableSkeleton } from '../../components/ui/Skeleton';

export function AdminProductsPage() {
  const [status, setStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], meta: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    adminApi
      .products({ status, q: query, page, limit: 10 })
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

  const changeStatus = async (product, nextStatus) => {
    setBusyId(product.id);
    try {
      const updated = await adminApi.updateProductStatus(product.id, { status: nextStatus });
      setData((current) => ({
        ...current,
        items: current.items.map((item) =>
          item.id === product.id ? { ...item, status: updated.status } : item,
        ),
      }));
      toast.success(`${product.name} is now ${updated.status}.`);
    } catch (updateError) {
      toast.error(getErrorMessage(updateError, 'Could not update this product.'));
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await adminApi.deleteProduct(deleting.id);
      toast.success('Product removed from the marketplace.');
      setDeleting(null);
      setReloadKey((key) => key + 1);
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError, 'Could not remove this product.'));
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Catalog moderation</p>
          <h1 className="mt-2 text-[28px] leading-tight text-ink sm:text-[32px]">Products</h1>
          <p className="mt-1.5 text-[12px] text-muted">
            {loading ? 'Loading catalog…' : `${data.meta?.total || 0} products on the marketplace`}
          </p>
        </div>
        <Select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="h-10 py-1.5 text-xs sm:w-40"
          aria-label="Filter by product status"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </Select>
      </div>

      <form onSubmit={submitSearch} className="relative mt-5 max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted/70" />
        <input
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search products, SKUs or tags…"
          className="input-base h-10 pl-9 text-xs"
        />
      </form>

      <div className="mt-5">
        {error ? (
          <EmptyState
            icon={Package}
            title="Couldn’t load products"
            description="Something went wrong talking to the API. Please try again."
            action={
              <Button variant="secondary" size="sm" onClick={() => setReloadKey((key) => key + 1)}>
                Try again
              </Button>
            }
          />
        ) : loading ? (
          <TableSkeleton rows={8} />
        ) : data.items.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No products match that"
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
              <table className="table-base min-w-[980px]">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Store</th>
                    <th>Price</th>
                    <th>Inventory</th>
                    <th>Sales</th>
                    <th>Status</th>
                    <th>Updated</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-10 shrink-0 overflow-hidden rounded-lg border border-line bg-sand">
                            <ImageWithFallback src={product.images?.[0]} alt={product.name} />
                          </div>
                          <div className="min-w-0">
                            <p className="line-clamp-1 text-[12px] font-semibold text-ink">
                              {product.name}
                            </p>
                            <p className="mt-0.5 text-[10px] text-muted">
                              {product.sku} · {product.category}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <p className="text-[11px] font-medium text-ink">{product.store?.name || '—'}</p>
                        {product.store?.status && (
                          <Badge className={`mt-1 ${STORE_STATUS_STYLES[product.store.status] || ''}`}>
                            {product.store.status}
                          </Badge>
                        )}
                      </td>
                      <td className="text-[11.5px] font-semibold tabular text-ink">
                        {formatCurrency(product.price)}
                      </td>
                      <td>
                        <span
                          className={cn(
                            'inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold tabular',
                            product.stock === 0
                              ? 'bg-rose-50 text-rose-700'
                              : product.stock <= 5
                                ? 'bg-amber-50 text-amber-800'
                                : 'bg-paper text-ink-soft',
                          )}
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="text-[11.5px] tabular text-ink-soft">{product.soldCount || 0}</td>
                      <td>
                        <Select
                          value={product.status}
                          onChange={(event) => changeStatus(product, event.target.value)}
                          disabled={busyId === product.id}
                          className="h-8 min-w-[104px] py-0.5 text-[10.5px]"
                          aria-label={`Change status for ${product.name}`}
                        >
                          <option value="active">Active</option>
                          <option value="draft">Draft</option>
                          <option value="archived">Archived</option>
                        </Select>
                      </td>
                      <td className="whitespace-nowrap text-[10.5px] text-muted">
                        {formatDate(product.updatedAt)}
                      </td>
                      <td>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => setDeleting(product)}
                            className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Delete ${product.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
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
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title={`Remove “${deleting?.name}”?`}
        description="This deletes the product from the marketplace and any customer cart. Existing orders keep their product snapshot."
        confirmLabel="Remove product"
        loading={deleteLoading}
      >
        <p className="text-[12px] leading-relaxed text-ink-soft">
          The merchant will no longer see this product in their catalog. This action cannot be
          undone in the demo.
        </p>
      </ConfirmDialog>
    </div>
  );
}
