import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { getErrorMessage, merchantApi } from '../../lib/api';
import { PRODUCT_STATUS_STYLES } from '../../lib/constants';
import { formatCurrency, formatDate } from '../../lib/format';
import { cn } from '../../lib/utils';
import { Badge } from '../../components/ui/Badge';
import { Button, buttonStyles } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { Select } from '../../components/ui/Form';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { PageLoader } from '../../components/ui/Spinner';
import { TableSkeleton } from '../../components/ui/Skeleton';

export function MerchantProductsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], meta: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [deleting, setDeleting] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    merchantApi
      .products({ q: query, status, page, limit: 8 })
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
  }, [query, status, page, reloadKey]);

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQuery(searchTerm.trim());
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await merchantApi.deleteProduct(deleting.id);
      toast.success('Product deleted.');
      setDeleting(null);
      setReloadKey((key) => key + 1);
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError, 'Could not delete that product.'));
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Catalog</p>
          <h1 className="mt-2 text-[28px] leading-tight text-ink sm:text-[32px]">Products</h1>
          <p className="mt-1.5 text-[12px] text-muted">
            {loading ? 'Loading your catalog…' : `${data.meta?.total || 0} products across your store`}
          </p>
        </div>
        <Link to="/merchant/products/new" className={buttonStyles({ variant: 'dark', size: 'sm' })}>
          <Plus className="h-3.5 w-3.5" />
          Add product
        </Link>
      </div>

      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
        <form onSubmit={submitSearch} className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted/70" />
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by name, SKU or tag…"
            className="input-base h-10 pl-9 text-xs"
          />
        </form>
        <Select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="h-10 py-1.5 text-xs sm:w-44"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </Select>
      </div>

      <div className="mt-5">
        {error ? (
          <EmptyState
            icon={Package}
            title="Catalog unavailable"
            description="We couldn’t load your products. Please try again."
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
            icon={Package}
            title={query || status ? 'No products match that' : 'Your catalog is a blank canvas'}
            description={
              query || status
                ? 'Try another search or status filter.'
                : 'Add your first product and it will appear on your storefront right away.'
            }
            action={
              query || status ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSearchTerm('');
                    setQuery('');
                    setStatus('');
                    setPage(1);
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <Link to="/merchant/products/new">
                  <Button variant="dark" size="sm" icon={Plus}>
                    Add your first product
                  </Button>
                </Link>
              )
            }
          />
        ) : (
          <>
            <div className="table-shell overflow-x-auto">
              <table className="table-base min-w-[820px]">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Status</th>
                    <th>Price</th>
                    <th>Inventory</th>
                    <th>Sales</th>
                    <th>Updated</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-10 shrink-0 overflow-hidden rounded-lg border border-line bg-sand">
                            <ImageWithFallback src={product.images?.[0]} alt={product.name} />
                          </div>
                          <div className="min-w-0">
                            <Link
                              to={`/merchant/products/${product.id}/edit`}
                              className="line-clamp-1 text-[12.5px] font-semibold text-ink hover:text-brand-700"
                            >
                              {product.name}
                            </Link>
                            <p className="mt-0.5 text-[10px] text-muted">
                              {product.sku} · {product.category}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Badge className={PRODUCT_STATUS_STYLES[product.status]}>{product.status}</Badge>
                      </td>
                      <td className="whitespace-nowrap">
                        <p className="text-[12px] font-semibold tabular text-ink">
                          {formatCurrency(product.price)}
                        </p>
                        {product.compareAtPrice && (
                          <p className="text-[10px] text-muted line-through tabular">
                            {formatCurrency(product.compareAtPrice)}
                          </p>
                        )}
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
                          {product.stock} in stock
                        </span>
                      </td>
                      <td className="text-[12px] tabular text-ink-soft">{product.soldCount || 0}</td>
                      <td className="whitespace-nowrap text-[11px] text-muted">
                        {formatDate(product.updatedAt)}
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/merchant/products/${product.id}/edit`}
                            className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted transition hover:border-ink/30 hover:text-ink"
                            aria-label={`Edit ${product.name}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Link>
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
        title={`Delete “${deleting?.name}”?`}
        description="This removes the product from your storefront and any customer carts. Order history keeps its snapshot."
        confirmLabel="Delete product"
        loading={deleteLoading}
      >
        <p className="text-[12px] leading-relaxed text-ink-soft">
          This cannot be undone in the demo. If you just want to hide it, set its status to
          archived instead.
        </p>
      </ConfirmDialog>
    </div>
  );
}
