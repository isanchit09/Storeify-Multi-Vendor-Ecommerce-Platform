import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth, roleHome } from '../../context/AuthContext';
import { applyApiErrors, getErrorMessage } from '../../lib/api';
import { DEMO_ACCOUNTS } from '../../lib/constants';
import { loginSchema } from '../../lib/validation';
import { Button } from '../../components/ui/Button';
import { Field, Input } from '../../components/ui/Form';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { Logo } from '../../components/ui/Logo';

const LOGIN_IMAGE =
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80';

export function LoginPage() {
  const { user, login, initializing } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  if (!initializing && user) {
    return <Navigate to={roleHome(user)} replace />;
  }

  const fillDemo = (account) => {
    setValue('email', account.email, { shouldValidate: true });
    setValue('password', account.password, { shouldValidate: true });
    setServerError('');
    toast.message(`${account.role} demo filled in.`, { description: 'Press Sign in to continue.' });
  };

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const session = await login(values.email, values.password);
      toast.success(`Welcome back, ${session.user.name.split(' ')[0]}.`);
      const from = location.state?.from;
      const destination =
        from && from.startsWith('/') && !from.startsWith('/login') ? from : roleHome(session.user);
      navigate(destination, { replace: true });
    } catch (error) {
      applyApiErrors(error, setError);
      setServerError(getErrorMessage(error, 'Unable to sign in. Please try again.'));
    }
  };

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[1.02fr_1fr] lg:p-4">
      <aside className="relative m-4 hidden min-h-[calc(100vh-2rem)] overflow-hidden rounded-[2rem] bg-ink lg:block">
        <ImageWithFallback
          src={LOGIN_IMAGE}
          alt="The inside of a thoughtfully curated independent shop"
          className="absolute inset-0"
          imgClassName="opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-ink/85 via-ink/45 to-brand-900/70" />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-12">
          <Logo tone="light" />

          <div className="max-w-md">
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-200">
              <Sparkles className="h-3.5 w-3.5" />
              The marketplace
            </p>
            <h2 className="mt-4 font-display text-[36px] leading-[1.08] text-paper xl:text-[42px]">
              A thousand small shops, one thoughtful place.
            </h2>
            <p className="mt-4 max-w-sm text-[12.5px] leading-relaxed text-paper/60">
              Sign back in to pick up where you left off — whether you’re here to shop, track a
              parcel, or tend to your own storefront.
            </p>
            <div className="mt-7 flex items-center gap-3">
              <div className="flex -space-x-2.5">
                {['MC', 'JR', 'AO', 'KS'].map((initials) => (
                  <span
                    key={initials}
                    className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink/60 bg-brand-100 text-[9px] font-bold text-brand-900"
                  >
                    {initials}
                  </span>
                ))}
              </div>
              <p className="text-[10.5px] leading-tight text-paper/55">
                <span className="font-semibold text-paper/90">5 independent shops</span>
                <br />
                and their people, on Storeify
              </p>
            </div>
          </div>

          <p className="text-[10px] text-paper/30">
            Storeify · A demonstration marketplace, built for exploration.
          </p>
        </div>
      </aside>

      <main className="flex min-h-screen flex-col px-5 py-7 sm:px-10 lg:min-h-0">
        <div className="flex items-center justify-between lg:hidden">
          <Logo />
          <Link to="/" className="text-[11px] font-medium text-muted">
            Marketplace
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-[420px]">
            <p className="eyebrow">Welcome back</p>
            <h1 className="mt-2 text-[38px] leading-none">Come on in.</h1>
            <p className="mt-3 text-[13px] leading-relaxed text-muted">
              Sign in to shop, follow your orders, or open your merchant console.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4" noValidate>
              <Field label="Email address" error={errors.email?.message} htmlFor="login-email" required>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  invalid={Boolean(errors.email)}
                  {...register('email')}
                />
              </Field>

              <Field label="Password" error={errors.password?.message} htmlFor="login-password" required>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Your password"
                    className="pr-11"
                    invalid={Boolean(errors.password)}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((shown) => !shown)}
                    className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:bg-paper hover:text-ink"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </Field>

              {serverError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12px] leading-relaxed text-rose-700">
                  {serverError}
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                variant="dark"
                className="w-full"
                loading={isSubmitting}
                iconRight={ArrowRight}
              >
                Sign in
              </Button>
            </form>

            <div className="my-7 flex items-center gap-3">
              <span className="h-px flex-1 bg-line" />
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                Or try a demo account
              </span>
              <span className="h-px flex-1 bg-line" />
            </div>

            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => fillDemo(account)}
                  className="group flex w-full items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-left transition hover:border-brand-300 hover:bg-brand-50/30"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper text-[10px] font-bold uppercase text-ink-soft group-hover:bg-brand-100 group-hover:text-brand-800">
                    {account.role[0]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-[12px] font-semibold text-ink">
                      {account.role}
                      <span className="text-[9px] font-medium uppercase tracking-wide text-muted">
                        {account.hint}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-[10.5px] text-muted">
                      {account.email}
                    </span>
                  </span>
                  <span className="shrink-0 text-[10px] font-semibold text-brand-700 opacity-0 transition group-hover:opacity-100">
                    Use
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-center text-[9.5px] leading-relaxed text-muted/80">
              Demo account passwords are included in the project README.
            </p>

            <p className="mt-7 text-center text-[12.5px] text-muted">
              New to Storeify?{' '}
              <Link to="/register" className="font-semibold text-ink underline-offset-4 hover:underline">
                Create an account
              </Link>
            </p>

            <Link
              to="/"
              className="mt-8 flex items-center justify-center gap-1.5 text-[11px] font-medium text-muted transition hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to the marketplace
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
