import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { Logo } from '../ui/Logo';

const COLUMNS = [
  {
    title: 'Shop',
    links: [
      { label: 'All products', to: '/products' },
      { label: 'Independent stores', to: '/stores' },
      { label: 'Home & Living', to: '/products?category=Home%20%26%20Living' },
      { label: 'Coffee & Pantry', to: '/products?category=Coffee%20%26%20Pantry' },
      { label: 'Fashion', to: '/products?category=Fashion' },
    ],
  },
  {
    title: 'Sell',
    links: [
      { label: 'Open a store', to: '/register?role=merchant' },
      { label: 'Merchant sign in', to: '/login' },
      { label: 'Merchant console', to: '/merchant' },
      { label: 'Storefront settings', to: '/merchant/store' },
    ],
  },
  {
    title: 'Your account',
    links: [
      { label: 'Sign in', to: '/login' },
      { label: 'Create an account', to: '/register' },
      { label: 'Orders & tracking', to: '/account/orders' },
      { label: 'Profile settings', to: '/account/profile' },
    ],
  },
];

export function Footer() {
  const [email, setEmail] = useState('');

  const subscribe = (event) => {
    event.preventDefault();
    if (!email.trim()) return;
    toast.success('You’re on the list. (Demo — no email will be sent.)');
    setEmail('');
  };

  return (
    <footer className="mt-20 bg-ink text-paper">
      <div className="container-page py-14 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo tone="light" />
            <p className="mt-5 text-[13px] leading-relaxed text-paper/60">
              A marketplace for independent shops and the people who make things worth
              keeping. Discover slowly, buy directly.
            </p>
            <form onSubmit={subscribe} className="mt-6">
              <label htmlFor="newsletter" className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-paper/45">
                Good things, occasionally
              </label>
              <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] p-1 pl-4 focus-within:border-white/35">
                <input
                  id="newsletter"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                  className="min-w-0 flex-1 bg-transparent text-[12.5px] text-paper outline-none placeholder:text-paper/35"
                />
                <button
                  type="submit"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper text-ink transition hover:bg-brand-200"
                  aria-label="Subscribe"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-paper/45">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-[12.5px] text-paper/65 transition hover:text-paper"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-paper/40">
            © {new Date().getFullYear()} Storeify. A demo marketplace built with React
            &amp; Express.
          </p>
          <p className="text-[11px] text-paper/40">
            Payments and shipping are simulated in this development phase.
          </p>
        </div>
      </div>
    </footer>
  );
}
