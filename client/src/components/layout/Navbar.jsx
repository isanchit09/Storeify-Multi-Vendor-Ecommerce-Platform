import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth, roleHome } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { cn } from '../../lib/utils';
import { Avatar } from '../ui/Avatar';
import { Logo } from '../ui/Logo';
import { buttonStyles } from '../ui/Button';

const NAV_LINKS = [
  { to: '/products', label: 'Shop all' },
  { to: '/stores', label: 'Stores' },
  { to: '/register?role=merchant', label: 'Sell on Storeify' },
];

export function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [term, setTerm] = useState('');
  const accountRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClick = (event) => {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const submitSearch = (event) => {
    event.preventDefault();
    const query = term.trim();
    navigate(query ? `/products?q=${encodeURIComponent(query)}` : '/products');
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out.');
    navigate('/');
  };

  const isActive = (to) => {
    if (to.includes('?')) return false;
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  const showCart = !user || user.role === 'customer';
  const cartTarget = user?.role === 'customer' ? '/cart' : '/login';

  return (
    <>
      <div className="bg-ink text-paper">
        <div className="container-page flex h-9 items-center justify-between text-[10.5px] font-medium tracking-wide">
          <p>Free shipping on orders over ₹2,500 · 30-day returns</p>
          <p className="hidden text-paper/55 sm:block">Independent shops, real people</p>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/90 backdrop-blur-xl">
        <div className="container-page flex h-[72px] items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-ink lg:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <Logo />

          <nav className="ml-5 hidden items-center gap-0.5 lg:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  'rounded-full px-3.5 py-2 text-[13px] font-medium transition',
                  isActive(link.to)
                    ? 'bg-white text-ink shadow-sm'
                    : 'text-ink-soft hover:bg-white/70 hover:text-ink',
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto hidden items-center gap-2.5 md:flex">
            <form onSubmit={submitSearch} className="relative hidden lg:block">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70" />
              <input
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Search the marketplace"
                className="h-10 w-56 rounded-full border border-line bg-white/80 pl-10 pr-4 text-[12.5px] text-ink outline-none transition placeholder:text-muted/60 focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-500/10 xl:w-64"
                aria-label="Search products"
              />
            </form>

            {showCart && (
              <Link
                to={cartTarget}
                className="relative grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-ink transition hover:border-ink/25 hover:bg-paper"
                aria-label={`Cart${itemCount ? `, ${itemCount} items` : ''}`}
              >
                <ShoppingBag className="h-[17px] w-[17px]" strokeWidth={1.8} />
                {itemCount > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[9px] font-bold text-white ring-2 ring-canvas">
                    {itemCount}
                  </span>
                )}
              </Link>
            )}

            {user ? (
              <div className="relative" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountOpen((open) => !open)}
                  className="flex h-10 items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-2.5 text-left transition hover:border-ink/25"
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                >
                  <Avatar name={user.name} src={user.avatar} size="xs" />
                  <span className="max-w-24 truncate text-[12.5px] font-semibold text-ink">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown
                    className={cn('h-3.5 w-3.5 text-muted transition', accountOpen && 'rotate-180')}
                  />
                </button>

                {accountOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-line bg-white shadow-lift animate-fade-up"
                  >
                    <div className="border-b border-line bg-paper/70 px-4 py-3.5">
                      <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                      <p className="truncate text-[11px] text-muted">{user.email}</p>
                      <span className="mt-2 inline-flex rounded-full border border-brand-200 bg-brand-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-brand-800">
                        {user.role}
                      </span>
                    </div>
                    <div className="p-1.5">
                      {user.role !== 'customer' && (
                        <Link
                          to={roleHome(user)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-medium text-ink-soft transition hover:bg-paper hover:text-ink"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          {user.role === 'admin' ? 'Admin console' : 'Merchant console'}
                        </Link>
                      )}
                      {user.role === 'customer' && (
                        <>
                          <Link
                            to="/account/orders"
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-medium text-ink-soft transition hover:bg-paper hover:text-ink"
                          >
                            <Package className="h-4 w-4" />
                            My orders
                          </Link>
                          <Link
                            to="/cart"
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-medium text-ink-soft transition hover:bg-paper hover:text-ink"
                          >
                            <ShoppingBag className="h-4 w-4" />
                            Your cart
                          </Link>
                        </>
                      )}
                      <Link
                        to="/account/profile"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-medium text-ink-soft transition hover:bg-paper hover:text-ink"
                      >
                        <User className="h-4 w-4" />
                        Account settings
                      </Link>
                    </div>
                    <div className="border-t border-line p-1.5">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-medium text-rose-600 transition hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full px-3 py-2 text-[13px] font-semibold text-ink-soft transition hover:bg-white hover:text-ink"
                >
                  Sign in
                </Link>
                <Link
                  to="/register?role=merchant"
                  className={buttonStyles({ variant: 'dark', size: 'sm' })}
                >
                  Start selling
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>

          <div className="ml-auto flex items-center gap-2 md:hidden">
            {showCart && (
              <Link
                to={cartTarget}
                className="relative grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-ink"
                aria-label={`Cart${itemCount ? `, ${itemCount} items` : ''}`}
              >
                <ShoppingBag className="h-[17px] w-[17px]" />
                {itemCount > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[9px] font-bold text-white ring-2 ring-canvas">
                    {itemCount}
                  </span>
                )}
              </Link>
            )}
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-line bg-canvas lg:hidden">
            <div className="container-page space-y-5 py-5">
              <form onSubmit={submitSearch} className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70" />
                <input
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                  placeholder="Search the marketplace"
                  className="input-base h-11 pl-10"
                  aria-label="Search products"
                />
              </form>

              <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={cn(
                      'rounded-xl px-3 py-2.5 text-sm font-semibold transition',
                      isActive(link.to) ? 'bg-white text-ink' : 'text-ink-soft hover:bg-white/70',
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>

              <div className="border-t border-line pt-4">
                {user ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={user.name} src={user.avatar} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                        <p className="truncate text-[11px] text-muted">{user.email}</p>
                      </div>
                    </div>
                    <div className="grid gap-1.5">
                      {user.role === 'customer' && (
                        <Link
                          to="/account/orders"
                          className="rounded-xl bg-white px-3 py-2.5 text-sm font-medium text-ink-soft"
                        >
                          My orders
                        </Link>
                      )}
                      {user.role !== 'customer' && (
                        <Link
                          to={roleHome(user)}
                          className="rounded-xl bg-white px-3 py-2.5 text-sm font-medium text-ink-soft"
                        >
                          {user.role === 'admin' ? 'Admin console' : 'Merchant console'}
                        </Link>
                      )}
                      <Link
                        to="/account/profile"
                        className="rounded-xl bg-white px-3 py-2.5 text-sm font-medium text-ink-soft"
                      >
                        Account settings
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-600"
                      >
                        Sign out
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Link
                      to="/login"
                      className={buttonStyles({ variant: 'secondary', size: 'sm', className: 'flex-1' })}
                    >
                      Sign in
                    </Link>
                    <Link
                      to="/register?role=merchant"
                      className={buttonStyles({ variant: 'dark', size: 'sm', className: 'flex-1' })}
                    >
                      Start selling
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
