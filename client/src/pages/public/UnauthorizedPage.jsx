import { Link } from 'react-router-dom';
import { ArrowLeft, LayoutDashboard, LockKeyhole } from 'lucide-react';
import { useAuth, roleHome } from '../../context/AuthContext';
import { Button, buttonStyles } from '../../components/ui/Button';

export function UnauthorizedPage() {
  const { user } = useAuth();

  return (
    <div className="container-page flex min-h-[65vh] items-center justify-center py-16">
      <div className="w-full max-w-lg text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-line bg-white text-brand-700 shadow-sm">
          <LockKeyhole className="h-7 w-7" strokeWidth={1.6} />
        </div>
        <p className="eyebrow mt-6">403 · Not your door</p>
        <h1 className="mt-3 text-[34px] leading-tight">This area belongs to another role.</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
          {user
            ? `You’re signed in as ${user.role === 'merchant' ? 'a merchant' : 'a customer'}. The page you tried to reach isn’t open to that account type.`
            : 'Please sign in with an account that has access to this area.'}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          {user ? (
            <Link to={roleHome(user)} className={buttonStyles({ variant: 'dark', size: 'md' })}>
              <LayoutDashboard className="h-4 w-4" />
              Go to my dashboard
            </Link>
          ) : (
            <Link to="/login" className={buttonStyles({ variant: 'dark', size: 'md' })}>
              Sign in
            </Link>
          )}
          <Link to="/" className={buttonStyles({ variant: 'secondary', size: 'md' })}>
            <ArrowLeft className="h-4 w-4" />
            Back to the marketplace
          </Link>
        </div>
        {user?.role === 'merchant' && (
          <p className="mt-5 text-[11px] text-muted">
            Looking to shop? Sign out and use a customer demo account such as{' '}
            <span className="font-medium text-ink">alex@example.com</span>.
          </p>
        )}
        {user?.role === 'customer' && (
          <p className="mt-5 text-[11px] text-muted">
            Want to open a store? You can register a merchant account alongside this one.
          </p>
        )}
      </div>
    </div>
  );
}
