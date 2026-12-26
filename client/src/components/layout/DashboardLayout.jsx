import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Store,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';
import { Avatar } from '../ui/Avatar';
import { Logo } from '../ui/Logo';

const MERCHANT_NAV = [
  { to: '/merchant', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/merchant/products', label: 'Products', icon: Package },
  { to: '/merchant/orders', label: 'Orders', icon: ClipboardList },
  { to: '/merchant/store', label: 'Storefront', icon: Store },
];

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'People', icon: Users },
  { to: '/admin/stores', label: 'Stores', icon: Store },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
];

export function DashboardLayout() {
  const { user, store, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.role === 'admin';
  const nav = isAdmin ? ADMIN_NAV : MERCHANT_NAV;
  const activeItem =
    [...nav].reverse().find((item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)) ||
    nav[0];

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out.');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-canvas">
      {mobileOpen && (
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-[1px] lg:hidden"
          aria-label="Close navigation"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[268px] flex-col bg-ink text-paper transition-transform duration-300 lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-5">
          <Logo to={isAdmin ? '/admin' : '/merchant'} tone="light" />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="grid h-8 w-8 place-items-center rounded-full text-paper/60 hover:bg-white/10 hover:text-paper lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-3">
            <Avatar
              name={store?.name || user?.name}
              src={store?.logo || user?.avatar}
              shape="square"
              tone="dark"
            />
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold text-paper">
                {isAdmin ? 'Platform overview' : store?.name || 'Your store'}
              </p>
              <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-paper/40">
                {isAdmin ? 'Administrator' : 'Merchant console'}
              </p>
            </div>
          </div>
          {!isAdmin && store && (
            <span
              className={cn(
                'mt-3 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em]',
                store.status === 'active'
                  ? 'border-brand-400/25 bg-brand-400/10 text-brand-300'
                  : 'border-rose-400/25 bg-rose-400/10 text-rose-300',
              )}
            >
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  store.status === 'active' ? 'bg-brand-300' : 'bg-rose-400',
                )}
              />
              {store.status}
            </span>
          )}
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Console navigation">
          <p className="px-3 pb-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-paper/30">
            Workspace
          </p>
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition',
                  isActive
                    ? 'bg-white/[0.09] text-paper shadow-inset'
                    : 'text-paper/55 hover:bg-white/[0.05] hover:text-paper',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn('h-[17px] w-[17px]', isActive ? 'text-brand-300' : 'text-paper/45')}
                    strokeWidth={1.8}
                  />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-3 border-t border-white/10 p-3">
          <Link
            to={isAdmin ? '/' : `/stores/${store?.slug || ''}`}
            className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-[12px] font-medium text-paper/55 transition hover:bg-white/[0.05] hover:text-paper"
          >
            <ArrowUpRight className="h-4 w-4" />
            {isAdmin ? 'View marketplace' : 'View storefront'}
          </Link>

          <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.05] px-3 py-2.5">
            <Avatar name={user?.name} src={user?.avatar} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11.5px] font-semibold text-paper">{user?.name}</p>
              <p className="truncate text-[10px] text-paper/40">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-paper/40 transition hover:bg-white/10 hover:text-paper"
              aria-label="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[268px]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-canvas/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-ink lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div className="flex min-w-0 items-center gap-2 text-[12px]">
            <span className="text-muted">{isAdmin ? 'Admin' : 'Merchant'}</span>
            <span className="text-line">/</span>
            <span className="truncate font-semibold text-ink">{activeItem?.label}</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden rounded-full border border-line bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted sm:inline-flex">
              Demo data
            </span>
            <Avatar name={user?.name} src={user?.avatar} size="sm" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1480px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
