import {
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  ORDER_STATUS,
  ORDER_STATUS_FLOW,
  PAYMENT_STATUS,
  PRODUCT_STATUS,
  STORE_STATUS,
  TAX_RATE,
} from '../constants/domain.js';
import { orderRepository } from '../repositories/order.repository.js';
import { productRepository } from '../repositories/product.repository.js';
import { storeRepository } from '../repositories/store.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { createId, nowIso, roundMoney } from '../utils/helpers.js';
import { getPagination, paginate } from '../utils/pagination.js';
import { cartService } from './cart.service.js';
import { storeService } from './store.service.js';

const DEFAULT_NOTES = {
  confirmed: 'Order accepted by the merchant',
  packed: 'Items packed and ready to ship',
  shipped: 'Handed to the carrier',
  delivered: 'Delivered to the customer',
  cancelled: 'Order cancelled by the merchant',
};

const addDays = (iso, days) => new Date(new Date(iso).getTime() + days * 86400 * 1000).toISOString();

const generateTrackingNumber = () =>
  `ST${Math.floor(10000000 + Math.random() * 89999999)}IN`;

const hydrate = async (order, { includeCustomer = false } = {}) => {
  if (!order) return null;
  const [store, customer] = await Promise.all([
    storeRepository.findById(order.storeId),
    includeCustomer ? userRepository.findById(order.customerId) : Promise.resolve(null),
  ]);

  return {
    ...order,
    itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
    store: store
      ? {
          id: store.id,
          name: store.name,
          slug: store.slug,
          logo: store.logo,
          status: store.status,
        }
      : { id: order.storeId, name: order.storeName, slug: null, logo: null, status: 'unknown' },
    ...(includeCustomer
      ? {
          customer: customer
            ? { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone }
            : null,
        }
      : {}),
    nextStatus: ORDER_STATUS_FLOW[order.status] || null,
    canCancel: [ORDER_STATUS.PENDING, ORDER_STATUS.CONFIRMED].includes(order.status),
  };
};

const hydrateMany = (orders, options) => Promise.all(orders.map((order) => hydrate(order, options)));

const restoreStock = async (order) => {
  for (const item of order.items) {
    const product = await productRepository.findById(item.productId);
    if (!product) continue;
    await productRepository.updateById(product.id, {
      stock: product.stock + item.quantity,
      soldCount: Math.max(0, (product.soldCount || 0) - item.quantity),
      updatedAt: nowIso(),
    });
  }
};

const assertValidTransition = (currentStatus, nextStatus) => {
  if (nextStatus === ORDER_STATUS.CANCELLED) {
    if (![ORDER_STATUS.PENDING, ORDER_STATUS.CONFIRMED, ORDER_STATUS.PACKED].includes(currentStatus)) {
      throw ApiError.badRequest('This order can no longer be cancelled.');
    }
    return;
  }

  if (ORDER_STATUS_FLOW[currentStatus] !== nextStatus) {
    throw ApiError.badRequest(
      `Invalid status change. An order that is "${currentStatus}" cannot move to "${nextStatus}".`,
    );
  }
};

export const orderService = {
  /**
   * Checkout splits the cart into one order per store, which keeps fulfillment
   * and payouts clean in a multi-vendor marketplace.
   */
  async checkout(customer, payload) {
    const rawItems = await cartService.getRawItems(customer.id);
    if (rawItems.length === 0) {
      throw ApiError.badRequest('Your cart is empty.');
    }

    const products = await productRepository.findByIds(rawItems.map((item) => item.productId));
    const productMap = new Map(products.map((product) => [product.id, product]));
    const storeIds = [...new Set(products.map((product) => product.storeId))];
    const stores = await Promise.all(storeIds.map((id) => storeRepository.findById(id)));
    const storeMap = new Map(stores.filter(Boolean).map((store) => [store.id, store]));

    // Validate the whole cart before writing anything.
    for (const line of rawItems) {
      const product = productMap.get(line.productId);
      if (!product || product.status !== PRODUCT_STATUS.ACTIVE) {
        throw ApiError.badRequest('An item in your cart is no longer available. Remove it and try again.');
      }
      const store = storeMap.get(product.storeId);
      if (!store || store.status !== STORE_STATUS.ACTIVE) {
        throw ApiError.badRequest(`${store?.name || 'A store'} is not accepting orders right now.`);
      }
      if (line.quantity > product.stock) {
        throw ApiError.badRequest(`Only ${product.stock} of "${product.name}" left in stock.`);
      }
    }

    const timestamp = nowIso();
    const existingCount = await orderRepository.count();
    const grouped = new Map();

    for (const line of rawItems) {
      const product = productMap.get(line.productId);
      const snapshot = {
        productId: product.id,
        name: product.name,
        image: product.images?.[0] || null,
        sku: product.sku,
        price: product.price,
        quantity: line.quantity,
      };
      if (!grouped.has(product.storeId)) grouped.set(product.storeId, []);
      grouped.get(product.storeId).push(snapshot);
    }

    const drafts = [];
    let offset = 0;
    for (const [storeId, items] of grouped.entries()) {
      const store = storeMap.get(storeId);
      const subtotal = roundMoney(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
      const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
      const tax = roundMoney(subtotal * TAX_RATE);
      const total = roundMoney(subtotal + shippingFee + tax);

      drafts.push({
        id: createId('ord'),
        orderNumber: `ST-${1016 + existingCount + offset}`,
        customerId: customer.id,
        storeId,
        storeName: store.name,
        items,
        subtotal,
        shippingFee,
        tax,
        total,
        status: ORDER_STATUS.PENDING,
        paymentStatus: payload.paymentMethod === 'card' ? PAYMENT_STATUS.PAID : PAYMENT_STATUS.UNPAID,
        paymentMethod: payload.paymentMethod,
        shippingAddress: payload.shippingAddress,
        customerNote: payload.note || '',
        statusHistory: [
          { status: ORDER_STATUS.PENDING, note: 'Order placed', at: timestamp, by: 'customer' },
        ],
        trackingNumber: null,
        estimatedDelivery: addDays(timestamp, 5),
        cancellationReason: null,
        placedAt: timestamp,
        updatedAt: timestamp,
      });
      offset += 1;
    }

    const created = await orderRepository.insertMany(drafts);

    // Decrement stock after the orders exist.
    for (const line of rawItems) {
      const product = productMap.get(line.productId);
      await productRepository.updateById(product.id, {
        stock: product.stock - line.quantity,
        soldCount: (product.soldCount || 0) + line.quantity,
        updatedAt: timestamp,
      });
    }

    await cartService.clear(customer.id);
    return hydrateMany(created);
  },

  async listForCustomer(customerId, query = {}) {
    const pagination = getPagination(query);
    const orders = await orderRepository.list({
      customerId,
      status: query.status || undefined,
      search: query.q,
    });
    const result = paginate(orders, { page: pagination.page, limit: pagination.limit });
    return {
      items: await hydrateMany(result.items),
      meta: result.meta,
    };
  },

  async getForCustomer(customerId, orderId) {
    const order = await orderRepository.findById(orderId);
    if (!order || order.customerId !== customerId) {
      throw ApiError.notFound('Order not found.');
    }
    return hydrate(order, { includeCustomer: false });
  },

  async cancelForCustomer(customerId, orderId, reason) {
    const order = await orderRepository.findById(orderId);
    if (!order || order.customerId !== customerId) {
      throw ApiError.notFound('Order not found.');
    }
    if (![ORDER_STATUS.PENDING, ORDER_STATUS.CONFIRMED].includes(order.status)) {
      throw ApiError.badRequest('This order can no longer be cancelled. Please contact the store.');
    }

    const timestamp = nowIso();
    await restoreStock(order);
    const updated = await orderRepository.updateById(order.id, {
      status: ORDER_STATUS.CANCELLED,
      paymentStatus:
        order.paymentStatus === PAYMENT_STATUS.PAID
          ? PAYMENT_STATUS.REFUNDED
          : order.paymentStatus,
      cancellationReason: reason || 'Cancelled by customer',
      estimatedDelivery: null,
      statusHistory: [
        ...order.statusHistory,
        {
          status: ORDER_STATUS.CANCELLED,
          note: reason || 'Cancelled by customer',
          at: timestamp,
          by: 'customer',
        },
      ],
      updatedAt: timestamp,
    });
    return hydrate(updated);
  },

  async listForMerchant(userId, query = {}) {
    const store = await storeService.requireMerchantStore(userId);
    const pagination = getPagination(query);
    const orders = await orderRepository.list({
      storeId: store.id,
      status: query.status || undefined,
      search: query.q,
    });
    const result = paginate(orders, { page: pagination.page, limit: pagination.limit });
    return {
      items: await hydrateMany(result.items, { includeCustomer: true }),
      meta: result.meta,
    };
  },

  async getForMerchant(userId, orderId) {
    const store = await storeService.requireMerchantStore(userId);
    const order = await orderRepository.findById(orderId);
    if (!order || order.storeId !== store.id) {
      throw ApiError.notFound('Order not found.');
    }
    return hydrate(order, { includeCustomer: true });
  },

  async updateStatusForMerchant(userId, orderId, payload) {
    const store = await storeService.requireMerchantStore(userId);
    const order = await orderRepository.findById(orderId);
    if (!order || order.storeId !== store.id) {
      throw ApiError.notFound('Order not found.');
    }

    assertValidTransition(order.status, payload.status);
    const timestamp = nowIso();
    const isCancelled = payload.status === ORDER_STATUS.CANCELLED;

    if (isCancelled) {
      await restoreStock(order);
    }

    const statusHistory = [
      ...order.statusHistory,
      {
        status: payload.status,
        note: payload.note || DEFAULT_NOTES[payload.status] || `Status changed to ${payload.status}`,
        at: timestamp,
        by: 'merchant',
      },
    ];

    const updates = {
      status: payload.status,
      statusHistory,
      updatedAt: timestamp,
      ...(isCancelled
        ? {
            paymentStatus:
              order.paymentStatus === PAYMENT_STATUS.PAID
                ? PAYMENT_STATUS.REFUNDED
                : order.paymentStatus,
            cancellationReason: payload.note || 'Cancelled by merchant',
            estimatedDelivery: null,
          }
        : {}),
      ...(payload.status === ORDER_STATUS.SHIPPED
        ? { trackingNumber: payload.trackingNumber || order.trackingNumber || generateTrackingNumber() }
        : {}),
      ...(payload.status === ORDER_STATUS.DELIVERED
        ? { paymentStatus: PAYMENT_STATUS.PAID, deliveredAt: timestamp }
        : {}),
    };

    const updated = await orderRepository.updateById(order.id, updates);
    return hydrate(updated, { includeCustomer: true });
  },

  async listForAdmin(query = {}) {
    const pagination = getPagination(query);
    const orders = await orderRepository.list({
      status: query.status || undefined,
      search: query.q,
      from: query.from,
      to: query.to,
    });
    const result = paginate(orders, { page: pagination.page, limit: pagination.limit });
    return {
      items: await hydrateMany(result.items, { includeCustomer: true }),
      meta: result.meta,
    };
  },

  async getForAdmin(orderId) {
    const order = await orderRepository.findById(orderId);
    if (!order) throw ApiError.notFound('Order not found.');
    return hydrate(order, { includeCustomer: true });
  },

  async findByOrderNumber(orderNumber) {
    const order = await orderRepository.findOne((entry) => entry.orderNumber === orderNumber);
    if (!order) throw ApiError.notFound('Order not found.');
    return hydrate(order, { includeCustomer: true });
  },

  hydrate,
  hydrateMany,
};
