import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ClipboardList,
  Package,
  Plus,
  Receipt,
  Store,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage, merchantApi } from '../../lib/api';
import { formatCurrency, formatDate, formatNumber } from '../../lib/format';
import { cn } from '../../lib/utils';
import { RevenueChart, OrdersStatusChart } from '../../components/charts/DashboardCharts';
import { StatCard } from '../../components/dashboard/StatCard';
import { OrderStatusBadge } from '../../components/orders/OrderStatusBadge';
import { Badge } from '../../components/ui/Badge';
import { Button, buttonStyles } from '../../components/ui/Button';
import { DashboardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

export function MerchantDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    merchantApi
      .stats()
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
  }, [reloadKey]);

  if (loading) return <DashboardSkeleton />;

  if (error || !data) {
    return (
      <EmptyState
        icon={Store}
        title="Dashboard unavailable"
        description="We couldn’t load your store metrics. Check the API connection and try again."
        action={
          <Button variant="secondary" size="sm" onClick={() => setReloadKey((key) => key + 1)}>
            Try again
          </Button>
        }
      />
    );
  }

  const { store, metrics, revenueSeries, ordersByStatus, topProducts, lowStockProducts, recentOrders } =
    data;
  const firstName = user?.name?.split(' ')[0] || 'there';
  const seriesRevenue = revenueSeries.reduce((sum, point) => sum + point.revenue, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Merchant overview</p>
          <h1 className="mt-2 text-[28px] leading-tight text-ink sm:text-[32px]">
            {greeting()}, {firstName}.
          </h1>
          <p className="mt-1.5 text-[12px] text-muted">
            Here’s how <span className="font-medium text-ink-soft">{store.name}</span> is doing
            today.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/stores/${store.slug}`} className={buttonStyles({ variant: 'secondary', size: 'sm' })}>
            <ArrowUpRight className="h-3.5 w-3.5" />
            View storefront
          </Link>
          <Link to="/merchant/products/new" className={buttonStyles({ variant: 'dark', size: 'sm' })}>
            <Plus className="h-3.5 w-3.5" />
            Add product
          </Link>
        </div>
      </div>

      {store.status !== 'active' && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5">
          <Store className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <div>
            <p className="text-[12px] font-semibold text-rose-900">Your storefront is currently suspended.</p>
            <p className="mt-0.5 text-[11px] text-rose-700/80">
              Shoppers cannot browse or order from your shop. Contact platform support to reopen.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total revenue"
          value={formatCurrency(metrics.revenue)}
          icon={Wallet}
          delta={metrics.revenueChange}
          hint="vs previous 14 days"
        />
        <StatCard
          label="Orders"
          value={formatNumber(metrics.orders)}
          icon={ClipboardList}
          delta={metrics.ordersChange}
          hint="vs previous 14 days"
          accent="sand"
        />
        <StatCard
          label="Pending fulfillment"
          value={formatNumber(metrics.pendingOrders)}
          icon={Package}
          hint={`${metrics.deliveredOrders} delivered all time`}
          accent="accent"
        />
        <StatCard
          label="Average order"
          value={formatCurrency(metrics.averageOrderValue)}
          icon={Receipt}
          hint={`${metrics.activeProducts} active products`}
          accent="sand"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border border-line bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[12px] font-medium text-muted">Revenue · last 14 days</p>
              <p className="mt-1 font-display text-[26px] leading-none text-ink tabular">
                {formatCurrency(seriesRevenue)}
              </p>
            </div>
            <Badge tone="brand">14-day view</Badge>
          </div>
          <div className="mt-4">
            <RevenueChart data={revenueSeries} height={250} />
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[12px] font-medium text-muted">Order pipeline</p>
              <p className="mt-1 font-display text-[26px] leading-none text-ink">
                {formatNumber(metrics.orders)}
              </p>
            </div>
            <Link to="/merchant/orders" className="text-[10.5px] font-semibold text-brand-700 hover:underline">
              All orders
            </Link>
          </div>
          <div className="mt-2">
            <OrdersStatusChart data={ordersByStatus} height={250} />
          </div>
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <section className="overflow-hidden rounded-2xl border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="text-[13px] font-semibold text-ink">Recent orders</h2>
              <p className="mt-0.5 text-[10.5px] text-muted">The latest activity across your shop</p>
            </div>
            <Link
              to="/merchant/orders"
              className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-brand-700 hover:underline"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="px-5 py-12 text-center text-[12px] text-muted">
              No orders yet. Share your storefront to get the first one.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <Link
                          to={`/merchant/orders/${order.id}`}
                          className="font-semibold text-ink hover:text-brand-700"
                        >
                          {order.orderNumber}
                        </Link>
                        <p className="mt-0.5 text-[10px] text-muted">{formatDate(order.placedAt)}</p>
                      </td>
                      <td className="whitespace-nowrap text-[12px] text-ink-soft">
                        {order.customer?.name || '—'}
                      </td>
                      <td className="whitespace-nowrap text-[12px] font-semibold tabular text-ink">
                        {formatCurrency(order.total)}
                      </td>
                      <td>
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="text-right">
                        <Link
                          to={`/merchant/orders/${order.id}`}
                          className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted transition hover:border-ink/30 hover:text-ink"
                          aria-label={`View order ${order.orderNumber}`}
                        >
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-ink">Best sellers</h2>
              <span className="text-[9.5px] font-medium uppercase tracking-wide text-muted">By revenue</span>
            </div>
            {topProducts.length === 0 ? (
              <p className="py-8 text-center text-[11.5px] text-muted">No sales data yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line/70">
                {topProducts.map((product, index) => (
                  <li key={product.productId} className="flex items-center gap-3 py-2.5">
                    <span className="w-4 text-[10px] font-semibold tabular text-muted">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="h-10 w-9 shrink-0 overflow-hidden rounded-lg border border-line bg-sand">
                      <ImageWithFallback src={product.image} alt={product.name} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-[11.5px] font-semibold text-ink">{product.name}</p>
                      <p className="text-[10px] text-muted">{product.units} sold</p>
                    </div>
                    <p className="text-[11px] font-semibold tabular text-ink">
                      {formatCurrency(product.revenue)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-ink">Low stock</h2>
              <Badge tone={lowStockProducts.length ? 'warning' : 'success'} className="capitalize">
                {lowStockProducts.length ? `${lowStockProducts.length} to restock` : 'All good'}
              </Badge>
            </div>
            {lowStockProducts.length === 0 ? (
              <p className="py-6 text-center text-[11.5px] text-muted">
                Inventory looks healthy across active products.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {lowStockProducts.map((product) => (
                  <li key={product.id} className="flex items-center gap-3 rounded-xl bg-paper/60 px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-[11.5px] font-medium text-ink">{product.name}</p>
                      <p className="text-[9.5px] text-muted">SKU {product.sku}</p>
                    </div>
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[9.5px] font-bold',
                        product.stock === 0 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800',
                      )}
                    >
                      {product.stock} left
                    </span>
                    <Link
                      to={`/merchant/products/${product.id}/edit`}
                      className="text-[10px] font-semibold text-brand-700 hover:underline"
                    >
                      Edit
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
