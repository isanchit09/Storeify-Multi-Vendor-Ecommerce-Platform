export const ROLES = Object.freeze({
  CUSTOMER: 'customer',
  MERCHANT: 'merchant',
  ADMIN: 'admin',
});

export const USER_STATUS = Object.freeze({
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
});

export const STORE_STATUS = Object.freeze({
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  PENDING: 'pending',
});

export const PRODUCT_STATUS = Object.freeze({
  ACTIVE: 'active',
  DRAFT: 'draft',
  ARCHIVED: 'archived',
});

export const ORDER_STATUS = Object.freeze({
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PACKED: 'packed',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
});

export const ORDER_STATUS_FLOW = Object.freeze({
  pending: 'confirmed',
  confirmed: 'packed',
  packed: 'shipped',
  shipped: 'delivered',
});

export const PAYMENT_STATUS = Object.freeze({
  PAID: 'paid',
  UNPAID: 'unpaid',
  REFUNDED: 'refunded',
});

export const PAYMENT_METHODS = ['card', 'cod'];
export const PLATFORM_COMMISSION_RATE = 0.1;
export const FREE_SHIPPING_THRESHOLD = 2500;
export const FLAT_SHIPPING_FEE = 499;
export const TAX_RATE = 0.08;
