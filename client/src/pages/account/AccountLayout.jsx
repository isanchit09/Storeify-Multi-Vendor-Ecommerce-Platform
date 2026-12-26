import { NavLink, Outlet, Link } from 'react-router-dom';
import { ArrowUpRight, LayoutDashboard, Package, UserRound } from 'lucide-react';
import { useAuth, roleHome } from '../../context/AuthContext';
import { cn } from '../../lib/utils';
import { Avatar } from '../../components/ui/Avatar';
import { buttonStyles } from '../../components/ui/Button';
import { formatDate } from '../../lib/format';

const TABS = [
  { to: '/account/orders', label: 'Orders & tracking', icon: Package, customerOnly: true },
  { to: '/account/profile', label: 'Profile & password', icon: UserRound },
];

export function AccountLayout() {
  const { user } = useAuth();
  const tabs = TABS.filter((tab) => !tab.customerOnly || user?.role === 'customer');

  return (
    <div className="container-page py-10 sm:py-12">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={user?.name} src={user?.avatar} size="lg" />
          <div>
            <p className="eyebrow">Your account</p>
            <h1 className="mt-1 font-display text-[32px] leading-tight text-ink">
              {user?.name}
            </h1>
            <p className="mt-1 text-[11px] text-muted">
              {user?.email} · Member since{' '}
              {formatDate(user?.createdAt, { month: 'long', day: undefined })}
            </p>
          </div>
        </div>
        {user?.role !== 'customer' ? (
          <Link to={roleHome(user)} className={buttonStyles({ variant: 'dark', size: 'sm' })}>
            <LayoutDashboard className="h-4 w-4" />
            {user?.role === 'admin' ? 'Admin console' : 'Merchant console'}
          </Link>
        ) : (
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-brand-700 transition hover:text-brand-800"
          >
            Continue shopping
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[228px_1fr] lg:items-start">
        <aside className="lg:sticky lg:top-28">
          <nav
            className="flex gap-1 overflow-x-auto rounded-2xl border border-line bg-white p-1.5 no-scrollbar lg:flex-col"
            aria-label="Account navigation"
          >
            {tabs.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) =>
                  cn(
                    'flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[12.5px] font-medium transition',
                    isActive
                      ? 'bg-ink text-paper'
                      : 'text-ink-soft hover:bg-paper hover:text-ink',
                  )
                }
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-3 hidden rounded-2xl border border-line bg-paper/60 p-4 lg:block">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              A small note
            </p>
            <p className="mt-2 text-[10.5px] leading-relaxed text-muted">
              Accounts, carts and orders live in the demo’s in-memory store and reset when the API
              restarts.
            </p>
          </div>
        </aside>

        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
