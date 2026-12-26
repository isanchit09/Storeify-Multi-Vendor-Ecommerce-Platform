export const ORDER_STATUS = {
  pending: {
    label: 'Pending',
    badge: 'border-amber-200 bg-amber-50 text-amber-800',
    dot: 'bg-amber-500',
    description: 'Order placed. Waiting for the store to confirm it.',
  },
  confirmed: {
    label: 'Confirmed',
    badge: 'border-sky-200 bg-sky-50 text-sky-800',
    dot: 'bg-sky-500',
    description: 'The store has accepted your order and is preparing it.',
  },
  packed: {
    label: 'Packed',
    badge: 'border-indigo-200 bg-indigo-50 text-indigo-800',
    dot: 'bg-indigo-500',
    description: 'Your items are packed and waiting for the carrier.',
  },
  shipped: {
    label: 'Shipped',
    badge: 'border-violet-200 bg-violet-50 text-violet-800',
    dot: 'bg-violet-500',
    description: 'On the way. Use the tracking number to follow the delivery.',
  },
  delivered: {
    label: 'Delivered',
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    dot: 'bg-emerald-500',
    description: 'Delivered. We hope you love it.',
  },
  cancelled: {
    label: 'Cancelled',
    badge: 'border-rose-200 bg-rose-50 text-rose-800',
    dot: 'bg-rose-500',
    description: 'This order was cancelled.',
  },
};

export const ORDER_STATUS_OPTIONS = Object.entries(ORDER_STATUS).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

export const NEXT_STATUS_ACTION = {
  confirmed: 'Confirm order',
  packed: 'Mark as packed',
  shipped: 'Mark as shipped',
  delivered: 'Mark as delivered',
};

export const PAYMENT_LABELS = {
  paid: 'Paid',
  unpaid: 'Payment due',
  refunded: 'Refunded',
};

export const PAYMENT_METHOD_LABELS = {
  card: 'Card ending in 4242 (demo)',
  cod: 'Cash on delivery',
};

export const ROLE_LABELS = {
  customer: 'Customer',
  merchant: 'Merchant',
  admin: 'Administrator',
};

export const SORT_OPTIONS = [
  { value: 'popular', label: 'Most popular' },
  { value: 'newest', label: 'Newest arrivals' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];

export const STORE_CATEGORIES = [
  'Home & Living',
  'Fashion',
  'Outdoors',
  'Coffee & Pantry',
  'Plants',
  'Beauty',
  'Electronics',
  'Art & Prints',
];

export const PRODUCT_STATUS_STYLES = {
  active: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  draft: 'border-stone-200 bg-stone-100 text-stone-700',
  archived: 'border-zinc-200 bg-zinc-100 text-zinc-600',
};

export const USER_STATUS_STYLES = {
  active: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  suspended: 'border-rose-200 bg-rose-50 text-rose-800',
};

export const STORE_STATUS_STYLES = {
  active: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  suspended: 'border-rose-200 bg-rose-50 text-rose-800',
  pending: 'border-amber-200 bg-amber-50 text-amber-800',
};

export const DEMO_ACCOUNTS = [
  {
    role: 'Customer',
    email: 'alex@example.com',
    password: 'Customer@123',
    hint: 'Browse, cart and orders',
  },
  {
    role: 'Merchant',
    email: 'maya@linenandloom.dev',
    password: 'Merchant@123',
    hint: 'Linen & Loom studio',
  },
  {
    role: 'Admin',
    email: 'admin@storeify.dev',
    password: 'Admin@123',
    hint: 'Full platform access',
  },
];

export const CATEGORY_ICON_NAMES = {
  'Home & Living': 'sofa',
  Fashion: 'shirt',
  Outdoors: 'trees',
  'Coffee & Pantry': 'coffee',
  Plants: 'sprout',
  Beauty: 'sparkles',
  Electronics: 'headphones',
  'Art & Prints': 'frame',
};
