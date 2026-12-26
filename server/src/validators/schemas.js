import { z } from 'zod';
import { PRODUCT_STATUS } from '../constants/domain.js';

const trimmed = (min, max, label) =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);

const email = z
  .string({ required_error: 'Email is required' })
  .trim()
  .toLowerCase()
  .email('Enter a valid email address')
  .max(160);

const phone = z
  .string()
  .trim()
  .max(30, 'Phone number is too long')
  .optional()
  .or(z.literal(''));

const password = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/[A-Za-z]/, 'Password must include a letter')
  .regex(/[0-9]/, 'Password must include a number');

const imagePath = z
  .string()
  .trim()
  .min(1, 'Image is required')
  .refine(
    (value) => value.startsWith('/uploads/') || /^https?:\/\//i.test(value),
    'Image must be an uploaded file or a valid URL',
  );

const addressSchema = z.object({
  fullName: trimmed(2, 80, 'Full name'),
  line1: trimmed(3, 120, 'Address line 1'),
  line2: z.string().trim().max(120).optional().or(z.literal('')),
  city: trimmed(2, 80, 'City'),
  state: trimmed(2, 80, 'State'),
  postalCode: trimmed(2, 20, 'Postal code'),
  country: trimmed(2, 80, 'Country'),
  phone: trimmed(5, 30, 'Phone'),
});

export const registerSchema = z
  .object({
    name: trimmed(2, 60, 'Name'),
    email,
    password,
    role: z.enum(['customer', 'merchant'], {
      errorMap: () => ({ message: 'Choose either a customer or merchant account' }),
    }),
    phone,
    storeName: z.string().trim().max(80).optional().or(z.literal('')),
    storeCategory: z.string().trim().max(80).optional().or(z.literal('')),
    storeTagline: z.string().trim().max(140).optional().or(z.literal('')),
  })
  .superRefine((value, ctx) => {
    if (value.role === 'merchant' && (!value.storeName || value.storeName.length < 2)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['storeName'],
        message: 'Store name must be at least 2 characters',
      });
    }
  });

export const loginSchema = z.object({
  email,
  password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: trimmed(2, 60, 'Name'),
  phone,
  avatar: z.union([imagePath, z.literal(''), z.null()]).optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: password,
    confirmPassword: z.string().min(1, 'Please confirm the new password'),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export const storeUpdateSchema = z.object({
  name: trimmed(2, 80, 'Store name'),
  tagline: trimmed(4, 140, 'Tagline'),
  description: trimmed(20, 1200, 'Description'),
  category: trimmed(2, 80, 'Category'),
  email,
  phone: trimmed(5, 30, 'Phone'),
  logo: imagePath.optional().nullable().or(z.literal('')),
  banner: imagePath.optional().nullable().or(z.literal('')),
  address: z.object({
    line1: z.string().trim().max(120).optional().or(z.literal('')),
    city: z.string().trim().max(80).optional().or(z.literal('')),
    state: z.string().trim().max(80).optional().or(z.literal('')),
    postalCode: z.string().trim().max(20).optional().or(z.literal('')),
    country: z.string().trim().max(80).optional().or(z.literal('')),
  }),
});

const productBody = {
  name: trimmed(3, 120, 'Product name'),
  description: trimmed(20, 3000, 'Description'),
  category: trimmed(2, 80, 'Category'),
  price: z.coerce
    .number({ invalid_type_error: 'Price must be a number' })
    .positive('Price must be greater than 0')
    .max(1000000, 'Price is too large'),
  compareAtPrice: z
    .union([z.coerce.number().positive().max(1000000), z.null(), z.literal('')])
    .optional()
    .transform((value) => (value === '' || value === undefined ? null : value)),
  stock: z.coerce
    .number({ invalid_type_error: 'Stock must be a number' })
    .int('Stock must be a whole number')
    .min(0, 'Stock cannot be negative')
    .max(100000, 'Stock is too large'),
  sku: trimmed(3, 40, 'SKU'),
  images: z.array(imagePath).min(1, 'Add at least one image').max(6, 'Add at most 6 images'),
  tags: z.array(z.string().trim().max(24)).max(10).optional().default([]),
  highlights: z.array(z.string().trim().max(120)).max(6).optional().default([]),
  status: z.enum([PRODUCT_STATUS.ACTIVE, PRODUCT_STATUS.DRAFT, PRODUCT_STATUS.ARCHIVED]),
};

export const productCreateSchema = z.object(productBody);

export const productUpdateSchema = z.object({
  name: productBody.name.optional(),
  description: productBody.description.optional(),
  category: productBody.category.optional(),
  price: productBody.price.optional(),
  compareAtPrice: productBody.compareAtPrice,
  stock: productBody.stock.optional(),
  sku: productBody.sku.optional(),
  images: productBody.images.optional(),
  tags: productBody.tags,
  highlights: productBody.highlights,
  status: productBody.status.optional(),
});

export const cartAddSchema = z.object({
  productId: z.string().trim().min(1, 'Product is required'),
  quantity: z.coerce.number().int().min(1).max(99).default(1),
});

export const cartUpdateSchema = z.object({
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(99),
});

export const checkoutSchema = z.object({
  shippingAddress: addressSchema,
  paymentMethod: z.enum(['card', 'cod'], {
    errorMap: () => ({ message: 'Choose a payment method' }),
  }),
  note: z.string().trim().max(500).optional().or(z.literal('')),
});

export const orderStatusSchema = z.object({
  status: z.enum(['confirmed', 'packed', 'shipped', 'delivered', 'cancelled']),
  note: z.string().trim().max(300).optional().or(z.literal('')),
  trackingNumber: z.string().trim().max(60).optional().or(z.literal('')),
});

export const cancelOrderSchema = z.object({
  reason: z.string().trim().max(300).optional().or(z.literal('')),
});

export const userStatusSchema = z.object({
  status: z.enum(['active', 'suspended']),
  reason: z.string().trim().max(300).optional().or(z.literal('')),
});

export const storeStatusSchema = z.object({
  status: z.enum(['active', 'suspended']),
  reason: z.string().trim().max(300).optional().or(z.literal('')),
});

export const productStatusSchema = z.object({
  status: z.enum([PRODUCT_STATUS.ACTIVE, PRODUCT_STATUS.DRAFT, PRODUCT_STATUS.ARCHIVED]),
});
