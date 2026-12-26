import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowUpRight, ImageIcon, Save, Store } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { applyApiErrors, catalogApi, getErrorMessage, merchantApi } from '../../lib/api';
import { STORE_CATEGORIES, STORE_STATUS_STYLES } from '../../lib/constants';
import { storeSchema } from '../../lib/validation';
import { formatDate } from '../../lib/format';
import { cn } from '../../lib/utils';
import { Badge } from '../../components/ui/Badge';
import { Button, buttonStyles } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Field, Input, Select, Textarea } from '../../components/ui/Form';
import { ImageUploader } from '../../components/ui/ImageUploader';
import { PageLoader } from '../../components/ui/Spinner';

const EMPTY_ADDRESS = {
  line1: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'United States',
};

const toFormValues = (store) => ({
  name: store.name || '',
  tagline: store.tagline || '',
  description: store.description || '',
  category: store.category || 'Home & Living',
  email: store.email || '',
  phone: store.phone || '',
  logo: store.logo || '',
  banner: store.banner || '',
  address: {
    line1: store.address?.line1 || '',
    city: store.address?.city || '',
    state: store.address?.state || '',
    postalCode: store.address?.postalCode || '',
    country: store.address?.country || 'United States',
  },
});

export function StoreSettingsPage() {
  const { updateStore } = useAuth();
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [categories, setCategories] = useState(STORE_CATEGORIES);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(storeSchema),
    defaultValues: {
      name: '',
      tagline: '',
      description: '',
      category: 'Home & Living',
      email: '',
      phone: '',
      logo: '',
      banner: '',
      address: EMPTY_ADDRESS,
    },
  });

  useEffect(() => {
    let active = true;
    Promise.all([
      merchantApi.getStore(),
      catalogApi.categories().catch(() => []),
    ])
      .then(([storeData, categoryData]) => {
        if (!active) return;
        setStore(storeData);
        reset(toFormValues(storeData));
        if (categoryData.length) setCategories(categoryData.map((entry) => entry.name));
      })
      .catch((error) => {
        if (active) setLoadError(error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reset]);

  const logo = watch('logo');
  const banner = watch('banner');
  const description = watch('description') || '';

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const updated = await merchantApi.updateStore({
        ...values,
        logo: values.logo || null,
        banner: values.banner || null,
        address: values.address || EMPTY_ADDRESS,
      });
      setStore(updated);
      updateStore(updated);
      reset(toFormValues(updated));
      toast.success('Storefront updated.');
    } catch (error) {
      applyApiErrors(error, setError);
      setServerError(getErrorMessage(error, 'Could not save your storefront.'));
    }
  };

  if (loading) return <PageLoader label="Loading storefront" />;

  if (loadError || !store) {
    return (
      <EmptyState
        icon={Store}
        title="Storefront unavailable"
        description="We couldn’t load your store settings. Please try again."
      />
    );
  }

  const storefrontUrl = `${window.location.origin}/stores/${store.slug}`;

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Your shop</p>
          <h1 className="mt-2 text-[28px] leading-tight text-ink sm:text-[32px]">Storefront</h1>
          <p className="mt-1.5 text-[12px] text-muted">
            The details, imagery and contact information shoppers see.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge className={STORE_STATUS_STYLES[store.status] || ''}>{store.status}</Badge>
          <Link
            to={`/stores/${store.slug}`}
            className={buttonStyles({ variant: 'secondary', size: 'sm' })}
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
            View storefront
          </Link>
        </div>
      </div>

      {serverError && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12px] text-rose-700">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-5 xl:grid-cols-[1fr_330px] xl:items-start" noValidate>
        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-brand-700" />
              <h2 className="text-[13px] font-semibold text-ink">Branding</h2>
            </div>
            <div className="mt-5 space-y-5">
              <div>
                <ImageUploader
                  label="Banner image"
                  value={banner}
                  onChange={(url) => setValue('banner', url, { shouldDirty: true })}
                  folder="stores"
                  hint="Wide images work best · JPG, PNG or WebP"
                />
                <p className="mt-1.5 text-[10px] text-muted">
                  Displayed across the top of your storefront. A 16:5 image is ideal.
                </p>
              </div>
              <div className="max-w-[220px]">
                <ImageUploader
                  label="Store logo (optional)"
                  value={logo}
                  onChange={(url) => setValue('logo', url, { shouldDirty: true })}
                  folder="stores"
                  hint="Square works best"
                />
                <p className="mt-1.5 text-[10px] text-muted">
                  If empty, your store initials are used.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Store className="h-4 w-4 text-brand-700" />
              <h2 className="text-[13px] font-semibold text-ink">Store details</h2>
            </div>
            <div className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Store name" error={errors.name?.message} required>
                  <Input invalid={Boolean(errors.name)} {...register('name')} />
                </Field>
                <Field label="Category" error={errors.category?.message} required>
                  <Select {...register('category')}>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <Field
                label="Tagline"
                error={errors.tagline?.message}
                hint="One sentence that captures the shop."
                required
              >
                <Input
                  placeholder="Quiet objects for a slower home."
                  invalid={Boolean(errors.tagline)}
                  {...register('tagline')}
                />
              </Field>
              <Field
                label="About the store"
                error={errors.description?.message}
                hint={`${description.length}/1200 characters`}
                required
              >
                <Textarea
                  rows={5}
                  invalid={Boolean(errors.description)}
                  {...register('description')}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Contact email" error={errors.email?.message} required>
                  <Input
                    type="email"
                    invalid={Boolean(errors.email)}
                    {...register('email')}
                  />
                </Field>
                <Field label="Contact phone" error={errors.phone?.message} required>
                  <Input
                    type="tel"
                    invalid={Boolean(errors.phone)}
                    {...register('phone')}
                  />
                </Field>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 className="text-[13px] font-semibold text-ink">Studio address</h2>
            <p className="mt-1 text-[10.5px] text-muted">
              Shown as the shop’s location. Never used for shipping calculations in this demo.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Street address" error={errors.address?.line1?.message} className="sm:col-span-2">
                <Input placeholder="22 Clay Street" {...register('address.line1')} />
              </Field>
              <Field label="City" error={errors.address?.city?.message}>
                <Input placeholder="Portland" {...register('address.city')} />
              </Field>
              <Field label="State / region" error={errors.address?.state?.message}>
                <Input placeholder="OR" {...register('address.state')} />
              </Field>
              <Field label="Postal code" error={errors.address?.postalCode?.message}>
                <Input placeholder="97209" {...register('address.postalCode')} />
              </Field>
              <Field label="Country" error={errors.address?.country?.message}>
                <Input placeholder="United States" {...register('address.country')} />
              </Field>
            </div>
          </section>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-24">
          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="font-display text-lg text-ink">At a glance</h2>
            <dl className="mt-4 space-y-3 text-[11.5px]">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Status</dt>
                <dd>
                  <Badge className={STORE_STATUS_STYLES[store.status] || ''}>{store.status}</Badge>
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Products</dt>
                <dd className="font-medium tabular text-ink">{store.productCount || 0}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Active items</dt>
                <dd className="font-medium tabular text-ink">{store.activeProductCount || 0}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Rating</dt>
                <dd className="font-medium text-ink">
                  {store.rating ? `${store.rating.toFixed(1)} / 5` : 'No ratings yet'}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Opened</dt>
                <dd className="font-medium text-ink">
                  {formatDate(store.createdAt, { month: 'short', day: 'numeric' })}
                </dd>
              </div>
            </dl>

            <div className="mt-4 rounded-xl bg-paper/70 px-3.5 py-3">
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
                Storefront address
              </p>
              <p className="mt-1 break-all text-[10.5px] leading-relaxed text-ink-soft">
                {storefrontUrl}
              </p>
              <p className="mt-1.5 text-[9px] leading-relaxed text-muted">
                Your web address stays stable if you change the store name.
              </p>
            </div>
          </section>

          <Button
            type="submit"
            variant="dark"
            size="lg"
            className="w-full"
            loading={isSubmitting}
            icon={Save}
          >
            Save storefront
          </Button>
          <p className="px-1 text-[9.5px] leading-relaxed text-muted">
            {isDirty
              ? 'You have unsaved changes.'
              : 'Your storefront is up to date with the saved version.'}
          </p>
        </aside>
      </form>
    </div>
  );
}
