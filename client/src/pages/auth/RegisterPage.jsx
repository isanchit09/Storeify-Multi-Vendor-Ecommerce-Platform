import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, ShoppingBag, Sparkles, Store } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth, roleHome } from '../../context/AuthContext';
import { applyApiErrors, getErrorMessage } from '../../lib/api';
import { STORE_CATEGORIES } from '../../lib/constants';
import { registerSchema } from '../../lib/validation';
import { cn } from '../../lib/utils';
import { Button } from '../../components/ui/Button';
import { Field, Input, Select, Textarea } from '../../components/ui/Form';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { Logo } from '../../components/ui/Logo';

const REGISTER_IMAGE =
  'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1400&q=80';

const MERCHANT_PERKS = [
  'A storefront that carries your point of view',
  'Product and inventory tools that stay out of the way',
  'Orders, customers and revenue in one calm place',
];

export function RegisterPage() {
  const { user, register: registerAccount, initializing } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'merchant' ? 'merchant' : 'customer';
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: initialRole,
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
      storeName: '',
      storeCategory: 'Home & Living',
      storeTagline: '',
    },
  });

  const role = watch('role');
  const isMerchant = role === 'merchant';

  if (!initializing && user) {
    return <Navigate to={roleHome(user)} replace />;
  }

  const chooseRole = (nextRole) => {
    setValue('role', nextRole, { shouldValidate: true });
    clearErrors(['storeName', 'storeCategory', 'storeTagline']);
  };

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const session = await registerAccount({
        role: values.role,
        name: values.name,
        email: values.email,
        password: values.password,
        phone: values.phone || '',
        ...(values.role === 'merchant'
          ? {
              storeName: values.storeName,
              storeCategory: values.storeCategory,
              storeTagline: values.storeTagline,
            }
          : {}),
      });
      toast.success(
        session.user.role === 'merchant'
          ? 'Your storefront is open. Welcome to Storeify.'
          : 'Welcome to Storeify. Make yourself at home.',
      );
      navigate(roleHome(session.user), { replace: true });
    } catch (error) {
      applyApiErrors(error, setError);
      setServerError(getErrorMessage(error, 'We could not create your account. Please try again.'));
    }
  };

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[1fr_1.05fr] lg:p-4">
      <aside className="relative m-4 hidden min-h-[calc(100vh-2rem)] overflow-hidden rounded-[2rem] bg-ink lg:block">
        <ImageWithFallback
          src={REGISTER_IMAGE}
          alt="A warm studio interior with objects made by independent makers"
          className="absolute inset-0"
          imgClassName="opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-950/90 via-ink/50 to-ink/80" />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-12">
          <Logo tone="light" />

          <div className="max-w-md">
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-200">
              <Sparkles className="h-3.5 w-3.5" />
              {isMerchant ? 'For shopkeepers' : 'For the curious'}
            </p>
            <h2 className="mt-4 font-display text-[36px] leading-[1.06] text-paper xl:text-[42px]">
              {isMerchant
                ? 'Your shop, in a place that gets it.'
                : 'Find the good stuff, from the people who make it.'}
            </h2>
            <p className="mt-4 max-w-sm text-[12.5px] leading-relaxed text-paper/60">
              {isMerchant
                ? 'Open your storefront in a couple of minutes. Add products, take orders, and grow with a marketplace built around independent shops.'
                : 'Create an account to build a cart, check out across multiple shops, and follow every order from confirmation to your doorstep.'}
            </p>

            <ul className="mt-7 space-y-3">
              {(isMerchant
                ? MERCHANT_PERKS
                : [
                    'One cart across independent shops',
                    'Order updates from every store',
                    'Thoughtfully chosen things, made to last',
                  ]
              ).map((perk) => (
                <li key={perk} className="flex items-start gap-2.5 text-[12px] text-paper/70">
                  <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand-700 text-brand-200">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                  {perk}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-[10px] text-paper/30">
            Storeify · Demo accounts and data reset when the API restarts.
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
          <div className="w-full max-w-[480px]">
            <p className="eyebrow">Create an account</p>
            <h1 className="mt-2 text-[36px] leading-none">
              {isMerchant ? 'Open your shop.' : 'Make yourself at home.'}
            </h1>
            <p className="mt-3 text-[13px] leading-relaxed text-muted">
              {isMerchant
                ? 'Your storefront goes live as soon as you sign up. You can refine the details later.'
                : 'Join to shop independent stores and keep all your orders in one place.'}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2.5">
              {[
                {
                  value: 'customer',
                  label: 'Shop',
                  description: 'Browse and buy',
                  icon: ShoppingBag,
                },
                {
                  value: 'merchant',
                  label: 'Sell',
                  description: 'Open a storefront',
                  icon: Store,
                },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => chooseRole(option.value)}
                  aria-pressed={role === option.value}
                  className={cn(
                    'flex items-center gap-3 rounded-xl border p-3.5 text-left transition',
                    role === option.value
                      ? 'border-ink bg-ink text-paper shadow-sm'
                      : 'border-line bg-white text-ink hover:border-ink/25',
                  )}
                >
                  <span
                    className={cn(
                      'grid h-8 w-8 shrink-0 place-items-center rounded-lg',
                      role === option.value ? 'bg-white/10 text-paper' : 'bg-paper text-ink-soft',
                    )}
                  >
                    <option.icon className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-[12.5px] font-semibold">{option.label}</span>
                    <span
                      className={cn(
                        'mt-0.5 block text-[9.5px]',
                        role === option.value ? 'text-paper/50' : 'text-muted',
                      )}
                    >
                      {option.description}
                    </span>
                  </span>
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" error={errors.name?.message} required>
                  <Input
                    placeholder="Maya Chen"
                    autoComplete="name"
                    invalid={Boolean(errors.name)}
                    {...register('name')}
                  />
                </Field>
                <Field label="Phone (optional)" error={errors.phone?.message}>
                  <Input
                    placeholder="+1 503 555 0121"
                    autoComplete="tel"
                    invalid={Boolean(errors.phone)}
                    {...register('phone')}
                  />
                </Field>
              </div>

              <Field label="Email address" error={errors.email?.message} required>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  invalid={Boolean(errors.email)}
                  {...register('email')}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Password"
                  error={errors.password?.message}
                  hint="8+ characters, one letter and one number"
                  required
                >
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Make it memorable"
                      autoComplete="new-password"
                      className="pr-10"
                      invalid={Boolean(errors.password)}
                      {...register('password')}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((shown) => !shown)}
                      className="absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:bg-paper hover:text-ink"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </Field>
                <Field label="Confirm password" error={errors.confirmPassword?.message} required>
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="One more time"
                    autoComplete="new-password"
                    invalid={Boolean(errors.confirmPassword)}
                    {...register('confirmPassword')}
                  />
                </Field>
              </div>

              {isMerchant && (
                <div className="rounded-2xl border border-brand-200 bg-brand-50/40 p-4">
                  <div className="flex items-center gap-2">
                    <Store className="h-4 w-4 text-brand-700" />
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand-800">
                      Your storefront
                    </p>
                  </div>
                  <div className="mt-4 space-y-4">
                    <Field label="Store name" error={errors.storeName?.message} required>
                      <Input
                        placeholder="Linen & Loom"
                        invalid={Boolean(errors.storeName)}
                        {...register('storeName')}
                      />
                    </Field>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Main category" error={errors.storeCategory?.message}>
                        <Select {...register('storeCategory')}>
                          {STORE_CATEGORIES.map((category) => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </Select>
                      </Field>
                      <Field label="Tagline (optional)" error={errors.storeTagline?.message}>
                        <Input
                          placeholder="Quiet objects for a slower home."
                          {...register('storeTagline')}
                        />
                      </Field>
                    </div>
                  </div>
                </div>
              )}

              {serverError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12px] leading-relaxed text-rose-700">
                  {serverError}
                </div>
              )}

              <Button
                type="submit"
                variant="dark"
                size="lg"
                className="w-full"
                loading={isSubmitting}
                iconRight={ArrowRight}
              >
                {isMerchant ? 'Create my storefront' : 'Create my account'}
              </Button>

              <p className="text-center text-[9.5px] leading-relaxed text-muted">
                This is a demo environment. Accounts and data live in memory and reset when the
                API restarts.
              </p>
            </form>

            <p className="mt-5 text-center text-[12.5px] text-muted">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-ink underline-offset-4 hover:underline">
                Sign in
              </Link>
            </p>

            <Link
              to="/"
              className="mt-7 flex items-center justify-center gap-1.5 text-[11px] font-medium text-muted transition hover:text-ink"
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
