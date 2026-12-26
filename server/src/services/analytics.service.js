import {
  ORDER_STATUS,
  PRODUCT_STATUS,
  ROLES,
  STORE_STATUS,
  USER_STATUS,
} from '../constants/domain.js';
import { PLATFORM_COMMISSION_RATE } from '../constants/domain.js';
import { orderRepository } from '../repositories/order.repository.js';
import { productRepository } from '../repositories/product.repository.js';
import { storeRepository } from '../repositories/store.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { roundMoney } from '../utils/helpers.js';
import { toPublicUser } from '../utils/serializers.js';
import { orderService } from './order.service.js';
import { storeService } from './store.service.js';

const DAY_MS = 86400000;

const startOfUtcDay = (date = new Date()) =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

const percentChange = (current, previous) => {
  if (!previous) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 1000) / 10;
};

const buildSeries = (orders, days, valueForOrder) => {
  const today = startOfUtcDay();
  const buckets = new Map();

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date(today.getTime() - offset * DAY_MS);
    buckets.set(date.toISOString().slice(0, 10), {
      date: date.toISOString().slice(0, 10),
      label: date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
      revenue: 0,
      orders: 0,
    });
  }

  for (const order of orders) {
    const key = new Date(order.placedAt).toISOString().slice(0, 10);
    const bucket = buckets.get(key);
    if (!bucket) continue;
    bucket.orders += 1;
    if (order.status !== ORDER_STATUS.CANCELLED) {
      bucket.revenue = roundMoney(bucket.revenue + valueForOrder(order));
    }
  }

  return [...buckets.values()];
};

const statusCounts = (orders) => {
  const counts = Object.fromEntries(Object.values(ORDER_STATUS).map((status) => [status, 0]));
  for (const order of orders) counts[order.status] += 1;
  return counts;
};

export const analyticsService = {
  async getMerchantDashboard(userId) {
    const store = await storeService.requireMerchantStore(userId);
    const [orders, products] = await Promise.all([
      orderRepository.findByStore(store.id),
      productRepository.listByStore(store.id),
    ]);

    const paidOrders = orders.filter((order) => order.status !== ORDER_STATUS.CANCELLED);
    const revenue = roundMoney(paidOrders.reduce((sum, order) => sum + order.total, 0));
    const today = startOfUtcDay();
    const periodStart = new Date(today.getTime() - 13 * DAY_MS);
    const previousStart = new Date(today.getTime() - 27 * DAY_MS);

    const currentOrders = paidOrders.filter((order) => new Date(order.placedAt) >= periodStart);
    const previousOrders = paidOrders.filter((order) => {
      const placed = new Date(order.placedAt);
      return placed >= previousStart && placed < periodStart;
    });

    const currentRevenue = currentOrders.reduce((sum, order) => sum + order.total, 0);
    const previousRevenue = previousOrders.reduce((sum, order) => sum + order.total, 0);

    const topProductMap = new Map();
    for (const order of paidOrders) {
      for (const item of order.items) {
        const entry = topProductMap.get(item.productId) || {
          productId: item.productId,
          name: item.name,
          image: item.image,
          units: 0,
          revenue: 0,
        };
        entry.units += item.quantity;
        entry.revenue = roundMoney(entry.revenue + item.price * item.quantity);
        topProductMap.set(item.productId, entry);
      }
    }

    const recent = [...orders]
      .sort((a, b) => new Date(b.placedAt) - new Date(a.placedAt))
      .slice(0, 5);

    return {
      store: {
        id: store.id,
        name: store.name,
        slug: store.slug,
        status: store.status,
        rating: store.rating,
        reviewCount: store.reviewCount,
      },
      metrics: {
        revenue,
        orders: orders.length,
        paidOrders: paidOrders.length,
        deliveredOrders: orders.filter((order) => order.status === ORDER_STATUS.DELIVERED).length,
        pendingOrders: orders.filter((order) =>
          [ORDER_STATUS.PENDING, ORDER_STATUS.CONFIRMED, ORDER_STATUS.PACKED].includes(order.status),
        ).length,
        products: products.length,
        activeProducts: products.filter((product) => product.status === PRODUCT_STATUS.ACTIVE).length,
        lowStock: products.filter(
          (product) => product.status === PRODUCT_STATUS.ACTIVE && product.stock <= 5,
        ).length,
        averageOrderValue: paidOrders.length ? roundMoney(revenue / paidOrders.length) : 0,
        revenueChange: percentChange(currentRevenue, previousRevenue),
        ordersChange: percentChange(currentOrders.length, previousOrders.length),
      },
      revenueSeries: buildSeries(orders, 14, (order) => order.total),
      ordersByStatus: statusCounts(orders),
      topProducts: [...topProductMap.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5),
      lowStockProducts: products
        .filter((product) => product.status === PRODUCT_STATUS.ACTIVE && product.stock <= 5)
        .sort((a, b) => a.stock - b.stock)
        .slice(0, 5),
      recentOrders: await orderService.hydrateMany(recent, { includeCustomer: true }),
    };
  },

  async getAdminDashboard() {
    const [users, stores, products, orders] = await Promise.all([
      userRepository.all(),
      storeRepository.all(),
      productRepository.all(),
      orderRepository.all(),
    ]);

    const paidOrders = orders.filter((order) => order.status !== ORDER_STATUS.CANCELLED);
    const grossRevenue = roundMoney(paidOrders.reduce((sum, order) => sum + order.total, 0));
    const platformRevenue = roundMoney(grossRevenue * PLATFORM_COMMISSION_RATE);
    const lastWeek = new Date(Date.now() - 7 * DAY_MS);

    const storeRevenue = new Map();
    for (const order of paidOrders) {
      const entry = storeRevenue.get(order.storeId) || { revenue: 0, orders: 0 };
      entry.revenue = roundMoney(entry.revenue + order.total);
      entry.orders += 1;
      storeRevenue.set(order.storeId, entry);
    }

    const topStores = stores
      .map((store) => ({
        id: store.id,
        name: store.name,
        slug: store.slug,
        category: store.category,
        status: store.status,
        rating: store.rating,
        ...(storeRevenue.get(store.id) || { revenue: 0, orders: 0 }),
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const productMap = new Map(products.map((product) => [product.id, product]));
    const categoryTotals = new Map();
    for (const order of paidOrders) {
      for (const item of order.items) {
        const category = productMap.get(item.productId)?.category || 'Other';
        categoryTotals.set(
          category,
          roundMoney((categoryTotals.get(category) || 0) + item.price * item.quantity),
        );
      }
    }
    const categoryBreakdown = [...categoryTotals.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const today = startOfUtcDay();
    const periodStart = new Date(today.getTime() - 13 * DAY_MS);
    const previousStart = new Date(today.getTime() - 27 * DAY_MS);
    const currentRevenue = paidOrders
      .filter((order) => new Date(order.placedAt) >= periodStart)
      .reduce((sum, order) => sum + order.total, 0);
    const previousRevenue = paidOrders
      .filter((order) => {
        const placed = new Date(order.placedAt);
        return placed >= previousStart && placed < periodStart;
      })
      .reduce((sum, order) => sum + order.total, 0);

    const recentOrders = [...orders]
      .sort((a, b) => new Date(b.placedAt) - new Date(a.placedAt))
      .slice(0, 6);

    return {
      metrics: {
        users: users.length,
        customers: users.filter((user) => user.role === ROLES.CUSTOMER).length,
        merchants: users.filter((user) => user.role === ROLES.MERCHANT).length,
        suspendedUsers: users.filter((user) => user.status === USER_STATUS.SUSPENDED).length,
        stores: stores.length,
        activeStores: stores.filter((store) => store.status === STORE_STATUS.ACTIVE).length,
        products: products.length,
        activeProducts: products.filter((product) => product.status === PRODUCT_STATUS.ACTIVE)
          .length,
        orders: orders.length,
        grossRevenue,
        platformRevenue,
        averageOrderValue: paidOrders.length ? roundMoney(grossRevenue / paidOrders.length) : 0,
        newUsersLast7Days: users.filter((user) => new Date(user.createdAt) >= lastWeek).length,
        revenueChange: percentChange(currentRevenue, previousRevenue),
      },
      revenueSeries: buildSeries(orders, 30, (order) => order.total),
      ordersByStatus: statusCounts(orders),
      topStores,
      categoryBreakdown,
      recentOrders: await orderService.hydrateMany(recentOrders, { includeCustomer: true }),
      recentUsers: [...users]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5)
        .map(toPublicUser),
    };
  },
};
