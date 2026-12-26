import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Building2,
  ShieldCheck,
  Store,
  Users,
  Wallet,
} from 'lucide-react';
import { adminApi } from '../../lib/api';
import { formatCurrency, formatDate, formatNumber } from '../../lib/format';
import { STORE_STATUS_STYLES, USER_STATUS_STYLES } from '../../lib/constants';
import { cn } from '../../lib/utils';
import { CategoryBarChart, OrdersStatusChart, RevenueChart } from '../../components/charts/DashboardCharts';
import { StatCard } from '../../components/dashboard/StatCard';
import { OrderStatusBadge } from '../../components/orders/OrderStatusBadge';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button, buttonStyles } from '../../components/ui/Button';
import { DashboardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';

export function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    adminApi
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
        icon={ShieldCheck}
        title="Platform data unavailable"
        description="We couldn’t load the admin dashboard. Check the API connection and try again."
        action={
          <Button variant="secondary" size="sm" onClick={() => setReloadKey((key) => key + 1)}>
            Try again
          </Button>
        }
      />
    );
  }

  const { metrics, revenueSeries, ordersByStatus, topStores, categoryBreakdown, recentOrders, recentUsers } =
    data;
  const seriesRevenue = revenueSeries.reduce((sum, point) => sum + point.revenue, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Platform overview</p>
          <h1 className="mt-2 text-[28px] leading-tight text-ink sm:text-[32px]">
            The marketplace, at a glance.
          </h1>
          <p className="mt-1.5 text-[12px] text-muted">
            Shops, people and orders across Storeify ·{' '}
            {formatDate(new Date(), { weekday: 'long' })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="brand" dot="bg-brand-500">
            Live demo data
          </Badge>
          <Link to="/" className={buttonStyles({ variant: 'secondary', size: 'sm' })}>
            <ArrowUpRight className="h-3.5 w-3.5" />
            View marketplace
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Gross merchandise value"
          value={formatCurrency(metrics.grossRevenue)}
          icon={Wallet}
          delta={metrics.revenueChange}
          hint="vs previous 14 days"
        />
        <StatCard
          label="Platform revenue"
          value={formatCurrency(metrics.platformRevenue)}
          icon={Building2}
          hint="10% commission model"
          accent="accent"
        />
        <StatCard
          label="People"
          value={formatNumber(metrics.users)}
          icon={Users}
          hint={`${metrics.customers} customers · ${metrics.merchants} merchants`}
          accent="sand"
        />
        <StatCard
          label="Active stores"
          value={formatNumber(metrics.activeStores)}
          icon={Store}
          hint={`${metrics.stores} stores · ${metrics.activeProducts} active products`}
          accent="sand"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border border-line bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[12px] font-medium text-muted">Marketplace revenue · 30 days</p>
              <p className="mt-1 font-display text-[26px] leading-none text-ink tabular">
                {formatCurrency(seriesRevenue)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted">Orders</p>
              <p className="mt-0.5 text-[14px] font-semibold tabular text-ink">
                {formatNumber(metrics.orders)}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <RevenueChart data={revenueSeries} height={260} />
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[12px] font-medium text-muted">Orders by status</p>
              <p className="mt-1 font-display text-[26px] leading-none text-ink">
                {formatNumber(metrics.orders)}
              </p>
            </div>
            <Link to="/admin/orders" className="text-[10.5px] font-semibold text-brand-700 hover:underline">
              All orders
            </Link>
          </div>
          <div className="mt-2">
            <OrdersStatusChart data={ordersByStatus} height={260} />
          </div>
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.45fr_1fr]">
        <section className="overflow-hidden rounded-2xl border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="text-[13px] font-semibold text-ink">Top stores</h2>
              <p className="mt-0.5 text-[10.5px] text-muted">By gross revenue, all time</p>
            </div>
            <Link to="/admin/stores" className="text-[10.5px] font-semibold text-brand-700 hover:underline">
              Manage stores
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="table-base min-w-[540px]">
              <thead>
                <tr>
                  <th>Store</th>
                  <th>Revenue</th>
                  <th>Orders</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {topStores.map((store) => (
                  <tr key={store.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar name={store.name} size="sm" shape="square" />
                        <div>
                          <p className="text-[12px] font-semibold text-ink">{store.name}</p>
                          <p className="mt-0.5 text-[10px] text-muted">{store.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-[12px] font-semibold tabular text-ink">
                      {formatCurrency(store.revenue)}
                    </td>
                    <td className="text-[12px] tabular text-ink-soft">{store.orders}</td>
                    <td>
                      <Badge className={STORE_STATUS_STYLES[store.status] || ''}>{store.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5">
          <div>
            <h2 className="text-[13px] font-semibold text-ink">Sales by category</h2>
            <p className="mt-0.5 text-[10.5px] text-muted">Item revenue, all time</p>
          </div>
          {categoryBreakdown.length ? (
            <div className="mt-2">
              <CategoryBarChart data={categoryBreakdown} height={250} />
            </div>
          ) : (
            <p className="py-12 text-center text-[11.5px] text-muted">No sales data yet.</p>
          )}
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.45fr_1fr]">
        <section className="overflow-hidden rounded-2xl border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-[13px] font-semibold text-ink">Recent orders</h2>
            <Link to="/admin/orders" className="text-[10.5px] font-semibold text-brand-700 hover:underline">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="table-base min-w-[540px]">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Store</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <Link
                        to="/admin/orders"
                        className="text-[11.5px] font-semibold text-ink hover:text-brand-700"
                      >
                        {order.orderNumber}
                      </Link>
                      <p className="mt-0.5 text-[9.5px] text-muted">{formatDate(order.placedAt)}</p>
                    </td>
                    <td className="text-[11.5px] text-ink-soft">{order.customer?.name || '—'}</td>
                    <td className="text-[11.5px] text-ink-soft">{order.store?.name}</td>
                    <td className="text-[11.5px] font-semibold tabular text-ink">
                      {formatCurrency(order.total)}
                    </td>
                    <td>
                      <OrderStatusBadge status={order.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] font-semibold text-ink">Newest accounts</h2>
            <span className="text-[9.5px] text-muted">{metrics.newUsersLast7Days} joined this week</span>
          </div>
          <ul className="mt-3 divide-y divide-line/70">
            {recentUsers.map((user) => (
              <li key={user.id} className="flex items-center gap-3 py-3">
                <Avatar name={user.name} src={user.avatar} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-semibold text-ink">{user.name}</p>
                  <p className="truncate text-[10px] text-muted">{user.email}</p>
                </div>
                <div className="text-right">
                  <Badge tone={user.role === 'merchant' ? 'brand' : user.role === 'admin' ? 'dark' : 'neutral'}>
                    {user.role}
                  </Badge>
                  <p className="mt-1 text-[9px] text-muted">{formatDate(user.createdAt)}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
            <span className="text-[10px] text-muted">
              {metrics.suspendedUsers} suspended account{metrics.suspendedUsers === 1 ? '' : 's'}
            </span>
            <Link to="/admin/users" className="text-[10.5px] font-semibold text-brand-700 hover:underline">
              Manage people
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
