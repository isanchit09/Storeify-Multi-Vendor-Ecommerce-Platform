import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ImageIcon, Info, Package, Save, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { applyApiErrors, catalogApi, getErrorMessage, merchantApi } from '../../lib/api';
import { STORE_CATEGORIES } from '../../lib/constants';
import { productSchema } from '../../lib/validation';
import { Button, buttonStyles } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Field, Input, Select, Textarea } from '../../components/ui/Form';
import { ImageUploader } from '../../components/ui/ImageUploader';
import { PageLoader } from '../../components/ui/Spinner';

const EMPTY_VALUES = {
  name: '',
  description: '',
  category: '',
  price: '',
  compareAtPrice: '',
  stock: 0,
  sku: '',
  status: 'active',
  images: [],
  tagsText: '',
  highlightsText: '',
};

export function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState(null);
  const [categories, setCategories] = useState([]);
  const [serverError, setServerError] = useState('');
  const [existingName, setExistingName] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: EMPTY_VALUES,
  });

  const images = watch('images');
  const description = watch('description') || '';
  const price = watch('price');
  const compareAtPrice = watch('compareAtPrice');

  useEffect(() => {
    let active = true;
    const categoryPromise = catalogApi.categories().catch(() => []);
    const productPromise = isEdit ? merchantApi.product(id) : Promise.resolve(null);

    Promise.all([categoryPromise, productPromise])
      .then(([categoryData, product]) => {
        if (!active) return;
        const normalizedCategories = categoryData.length
          ? categoryData
          : STORE_CATEGORIES.map((name) => ({ id: name, name, icon: 'package' }));
        setCategories(normalizedCategories);

        if (product) {
          setExistingName(product.name);
          reset({
            name: product.name,
            description: product.description,
            category: product.category,
            price: product.price,
            compareAtPrice: product.compareAtPrice ?? '',
            stock: product.stock,
            sku: product.sku,
            status: product.status,
            images: product.images || [],
            tagsText: (product.tags || []).join(', '),
            highlightsText: (product.highlights || []).join('\n'),
          });
        } else if (normalizedCategories[0]) {
          setValue('category', normalizedCategories[0].name);
        }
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
  }, [id, isEdit, reset, setValue]);

  const onSubmit = async (values) => {
    setServerError('');
    const payload = {
      name: values.name,
      description: values.description,
      category: values.category,
      price: values.price,
      compareAtPrice:
        values.compareAtPrice === '' || values.compareAtPrice === undefined
          ? null
          : values.compareAtPrice,
      stock: values.stock,
      sku: values.sku,
      status: values.status,
      images: values.images,
      tags: values.tagsText
        ? values.tagsText.split(',').map((tag) => tag.trim()).filter(Boolean)
        : [],
      highlights: values.highlightsText
        ? values.highlightsText.split('\n').map((line) => line.trim()).filter(Boolean)
        : [],
    };

    try {
      if (isEdit) {
        await merchantApi.updateProduct(id, payload);
        toast.success('Product updated.');
      } else {
        await merchantApi.createProduct(payload);
        toast.success('Product added to your storefront.');
      }
      navigate('/merchant/products');
    } catch (error) {
      applyApiErrors(error, setError);
      setServerError(getErrorMessage(error, 'Could not save this product. Please try again.'));
    }
  };

  if (loading) return <PageLoader label="Loading product" />;

  if (loadError) {
    return (
      <EmptyState
        icon={Package}
        title="Product unavailable"
        description="This product may have been removed, or it belongs to a different store."
        action={
          <Link to="/merchant/products">
            <Button variant="secondary" size="sm" icon={ArrowLeft}>
              Back to products
            </Button>
          </Link>
        }
      />
    );
  }

  const discountPreview =
    Number(compareAtPrice) > Number(price) && Number(compareAtPrice) > 0
      ? Math.round(((Number(compareAtPrice) - Number(price)) / Number(compareAtPrice)) * 100)
      : null;

  return (
    <div>
      <Link
        to="/merchant/products"
        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted transition hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Products
      </Link>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">{isEdit ? 'Edit product' : 'New product'}</p>
          <h1 className="mt-2 text-[28px] leading-tight text-ink sm:text-[32px]">
            {isEdit ? existingName : 'Add something good.'}
          </h1>
          <p className="mt-1.5 text-[12px] text-muted">
            Good photography and an honest description go a long way.
          </p>
        </div>
        <Link to="/merchant/products" className={buttonStyles({ variant: 'ghost', size: 'sm' })}>
          Cancel
        </Link>
      </div>

      {serverError && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12px] text-rose-700">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-5 xl:grid-cols-[1fr_340px] xl:items-start" noValidate>
        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-brand-700" />
              <h2 className="text-[13px] font-semibold text-ink">The basics</h2>
            </div>
            <div className="mt-5 space-y-4">
              <Field label="Product name" error={errors.name?.message} required>
                <Input
                  placeholder="Hand-thrown ceramic vase"
                  invalid={Boolean(errors.name)}
                  {...register('name')}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Category" error={errors.category?.message} required>
                  <Select invalid={Boolean(errors.category)} {...register('category')}>
                    <option value="">Choose a category</option>
                    {categories.map((category) => (
                      <option key={category.id || category.name} value={category.name}>
                        {category.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="SKU" error={errors.sku?.message} hint="Unique in your store" required>
                  <Input
                    placeholder="LL-VASE-01"
                    invalid={Boolean(errors.sku)}
                    {...register('sku')}
                  />
                </Field>
              </div>
              <Field
                label="Description"
                error={errors.description?.message}
                hint={`${description.length}/3000 characters · at least 20`}
                required
              >
                <Textarea
                  rows={6}
                  placeholder="What is it, how is it made, and why will someone love it?"
                  invalid={Boolean(errors.description)}
                  {...register('description')}
                />
              </Field>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-brand-700" />
              <h2 className="text-[13px] font-semibold text-ink">Images</h2>
              <span className="ml-auto text-[10px] text-muted">First image is the cover</span>
            </div>
            <div className="mt-5">
              <ImageUploader
                value={images || []}
                onChange={(urls) => setValue('images', urls, { shouldValidate: true, shouldDirty: true })}
                multiple
                max={6}
                folder="products"
                hint="Upload a JPG, PNG, WebP or AVIF up to 5 MB"
              />
              {errors.images?.message && (
                <p className="mt-2 text-[12px] font-medium text-rose-600">{errors.images.message}</p>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-700" />
              <h2 className="text-[13px] font-semibold text-ink">The details</h2>
            </div>
            <div className="mt-5 space-y-4">
              <Field
                label="Highlights"
                error={errors.highlightsText?.message}
                hint="One per line — materials, dimensions, care. These become the checklist on the product page."
              >
                <Textarea
                  rows={4}
                  placeholder={'Hand-thrown stoneware\nMatte chalk glaze\nApprox. 24 cm tall'}
                  {...register('highlightsText')}
                />
              </Field>
              <Field
                label="Tags"
                error={errors.tagsText?.message}
                hint="Comma separated, useful for search and discovery"
              >
                <Input
                  placeholder="ceramics, handmade, vase"
                  {...register('tagsText')}
                />
              </Field>
            </div>
          </section>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-24">
          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-[13px] font-semibold text-ink">Status</h2>
            <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
              Active products are visible on your storefront.
            </p>
            <Select className="mt-3 h-10 py-1.5 text-xs" {...register('status')}>
              <option value="active">Active — visible to shoppers</option>
              <option value="draft">Draft — only you can see it</option>
              <option value="archived">Archived — hidden from the store</option>
            </Select>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-[13px] font-semibold text-ink">Pricing &amp; inventory</h2>
            <div className="mt-4 space-y-4">
              <Field label="Price" error={errors.price?.message} required>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted">₹</span>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="64.00"
                    className="pl-7"
                    invalid={Boolean(errors.price)}
                    {...register('price')}
                  />
                </div>
              </Field>
              <Field
                label="Compare-at price"
                error={errors.compareAtPrice?.message}
                hint={discountPreview ? `Shows as ${discountPreview}% off` : 'Optional original price'}
              >
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted">₹</span>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="78.00"
                    className="pl-7"
                    invalid={Boolean(errors.compareAtPrice)}
                    {...register('compareAtPrice')}
                  />
                </div>
              </Field>
              <Field
                label="Stock on hand"
                error={errors.stock?.message}
                hint="Low stock is flagged under 6 units"
                required
              >
                <Input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="18"
                  invalid={Boolean(errors.stock)}
                  {...register('stock')}
                />
              </Field>
            </div>
          </section>

          <div className="rounded-2xl border border-brand-200 bg-brand-50/50 p-4">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-700" />
              <p className="text-[10px] leading-relaxed text-brand-900/70">
                Changes appear on your storefront immediately. Orders already placed keep their
                original price and product snapshot.
              </p>
            </div>
          </div>

          <Button
            type="submit"
            variant="dark"
            size="lg"
            className="w-full"
            loading={isSubmitting}
            icon={Save}
          >
            {isEdit ? 'Save changes' : 'Publish product'}
          </Button>
          <Link
            to="/merchant/products"
            className={buttonStyles({ variant: 'secondary', size: 'md', className: 'w-full' })}
          >
            Cancel
          </Link>
        </aside>
      </form>
    </div>
  );
}
