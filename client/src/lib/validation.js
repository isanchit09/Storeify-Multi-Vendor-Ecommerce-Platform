import { z } from 'zod';

const required = (label) => `${label} is required`;

export const loginSchema = z.object({
  email: z.string().trim().min(1, required('Email')).email('Enter a valid email address'),
  password: z.string().min(1, required('Password')),
});

export const registerSchema = z
  .object({
    role: z.enum(['customer', 'merchant']),
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(60, 'Name is too long'),
    email: z.string().trim().min(1, required('Email')).email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password is too long')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
    phone: z.string().trim().max(30).optional().or(z.literal('')),
    storeName: z.string().trim().max(80).optional().or(z.literal('')),
    storeCategory: z.string().trim().max(80).optional().or(z.literal('')),
    storeTagline: z.string().trim().max(140).optional().or(z.literal('')),
  })
  .superRefine((value, ctx) => {
    if (value.password !== value.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmPassword'],
        message: 'Passwords do not match',
      });
    }
    if (value.role === 'merchant' && (value.storeName || '').trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['storeName'],
        message: 'Store name must be at least 2 characters',
      });
    }
  });

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  avatar: z.string().trim().optional().or(z.literal('')),
});

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password is too long')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Confirm your new password'),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export const checkoutSchema = z.object({
  shippingAddress: z.object({
    fullName: z.string().trim().min(2, 'Enter the recipient’s name'),
    line1: z.string().trim().min(3, 'Enter a street address'),
    line2: z.string().trim().max(120).optional().or(z.literal('')),
    city: z.string().trim().min(2, 'Enter a city'),
    state: z.string().trim().min(2, 'Enter a state or region'),
    postalCode: z.string().trim().min(2, 'Enter a postal code'),
    country: z.string().trim().min(2, 'Enter a country'),
    phone: z.string().trim().min(5, 'Enter a contact number'),
  }),
  paymentMethod: z.enum(['card', 'cod']),
  note: z.string().trim().max(500).optional().or(z.literal('')),
});

export const productSchema = z.object({
  name: z.string().trim().min(3, 'Product name must be at least 3 characters').max(120),
  description: z
    .string()
    .trim()
    .min(20, 'Write at least 20 characters about this product')
    .max(3000),
  category: z.string().min(1, 'Choose a category'),
  price: z.coerce.number({ invalid_type_error: 'Enter a price' }).positive('Enter a price above 0'),
  compareAtPrice: z.union([z.coerce.number().positive(), z.literal('')]).optional(),
  stock: z.coerce
    .number({ invalid_type_error: 'Enter inventory' })
    .int('Use a whole number')
    .min(0, 'Stock cannot be negative'),
  sku: z.string().trim().min(3, 'SKU must be at least 3 characters').max(40),
  status: z.enum(['active', 'draft', 'archived']),
  images: z.array(z.string()).min(1, 'Add at least one image').max(6, 'Up to 6 images'),
  tagsText: z.string().optional(),
  highlightsText: z.string().optional(),
});

export const storeSchema = z.object({
  name: z.string().trim().min(2, 'Store name is required').max(80),
  tagline: z.string().trim().min(4, 'Add a short tagline').max(140),
  description: z.string().trim().min(20, 'Tell customers a little more (20+ characters)').max(1200),
  category: z.string().min(1, 'Choose a category'),
  email: z.string().trim().min(1, required('Email')).email('Enter a valid email address'),
  phone: z.string().trim().min(5, 'Enter a contact phone'),
  logo: z.string().optional().or(z.literal('')),
  banner: z.string().optional().or(z.literal('')),
  address: z.object({
    line1: z.string().trim().optional().or(z.literal('')),
    city: z.string().trim().optional().or(z.literal('')),
    state: z.string().trim().optional().or(z.literal('')),
    postalCode: z.string().trim().optional().or(z.literal('')),
    country: z.string().trim().optional().or(z.literal('')),
  }),
});

export const imageField = z.string().optional().or(z.literal(''));
