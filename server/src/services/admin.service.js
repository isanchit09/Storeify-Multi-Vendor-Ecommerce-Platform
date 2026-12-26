import {
  ORDER_STATUS,
  PRODUCT_STATUS,
  ROLES,
  STORE_STATUS,
  USER_STATUS,
} from '../constants/domain.js';
import { cartRepository } from '../repositories/cart.repository.js';
import { orderRepository } from '../repositories/order.repository.js';
import { productRepository } from '../repositories/product.repository.js';
import { storeRepository } from '../repositories/store.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { nowIso } from '../utils/helpers.js';
import { getPagination, paginate } from '../utils/pagination.js';
import { toPublicUser } from '../utils/serializers.js';
import { orderService } from './order.service.js';

const storeSummary = (store) =>
  store
    ? {
        id: store.id,
        name: store.name,
        slug: store.slug,
        status: store.status,
        category: store.category,
        rating: store.rating,
      }
    : null;

const ownerSummary = (owner) =>
  owner ? { id: owner.id, name: owner.name, email: owner.email, status: owner.status } : null;

export const adminService = {
  async listUsers({ role, status, search, page, limit } = {}) {
    const pagination = getPagination({ page, limit }, { defaultLimit: 10, maxLimit: 50 });
    const allUsers = await userRepository.all();
    const allOrders = await orderRepository.all();
    const allStores = await storeRepository.all();

    const term = String(search || '').toLowerCase().trim();
    const filtered = allUsers
      .filter(
        (user) =>
          (!role || user.role === role) &&
          (!status || user.status === status) &&
          (!term ||
            user.name.toLowerCase().includes(term) ||
            user.email.toLowerCase().includes(term)),
      )
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const items = filtered.map((user) => {
      const orders = allOrders.filter((order) => order.customerId === user.id);
      return {
        ...toPublicUser(user),
        ordersCount: orders.length,
        lifetimeSpend:
          Math.round(
            orders
              .filter((order) => order.status !== ORDER_STATUS.CANCELLED)
              .reduce((sum, order) => sum + order.total, 0) * 100,
          ) / 100,
        store:
          user.role === ROLES.MERCHANT
            ? storeSummary(allStores.find((store) => store.ownerId === user.id))
            : null,
      };
    });

    const result = paginate(items, { page: pagination.page, limit: pagination.limit });
    return {
      ...result,
      counts: {
        all: allUsers.length,
        customers: allUsers.filter((user) => user.role === ROLES.CUSTOMER).length,
        merchants: allUsers.filter((user) => user.role === ROLES.MERCHANT).length,
        admins: allUsers.filter((user) => user.role === ROLES.ADMIN).length,
        suspended: allUsers.filter((user) => user.status === USER_STATUS.SUSPENDED).length,
      },
    };
  },

  async updateUserStatus(actor, userId, { status, reason }) {
    if (actor.id === userId) {
      throw ApiError.badRequest('You cannot change the status of your own account.');
    }
    const user = await userRepository.findById(userId);
    if (!user) throw ApiError.notFound('User not found.');

    if (user.role === ROLES.ADMIN && status === USER_STATUS.SUSPENDED) {
      const activeAdmins = await userRepository.count(
        (candidate) => candidate.role === ROLES.ADMIN && candidate.status === USER_STATUS.ACTIVE,
      );
      if (activeAdmins <= 1) {
        throw ApiError.badRequest('At least one active administrator is required.');
      }
    }

    const updated = await userRepository.updateById(userId, {
      status,
      statusReason: reason || '',
      statusUpdatedAt: nowIso(),
      updatedAt: nowIso(),
    });

    // A suspended merchant's storefront should stop accepting orders too.
    if (user.role === ROLES.MERCHANT && status === USER_STATUS.SUSPENDED) {
      const store = await storeRepository.findByOwnerId(userId);
      if (store) {
        await storeRepository.updateById(store.id, {
          status: STORE_STATUS.SUSPENDED,
          updatedAt: nowIso(),
        });
      }
    }

    return toPublicUser(updated);
  },

  async listStores({ status, search, category, page, limit } = {}) {
    const pagination = getPagination({ page, limit }, { defaultLimit: 10, maxLimit: 50 });
    const [stores, orders, users] = await Promise.all([
      storeRepository.list({ status, search, category }),
      orderRepository.all(),
      userRepository.all(),
    ]);
    const userMap = new Map(users.map((user) => [user.id, user]));

    const items = await Promise.all(
      stores.map(async (store) => {
        const storeOrders = orders.filter((order) => order.storeId === store.id);
        const paid = storeOrders.filter((order) => order.status !== ORDER_STATUS.CANCELLED);
        return {
          ...store,
          owner: ownerSummary(userMap.get(store.ownerId)),
          productCount: await productRepository.countByStore(store.id),
          ordersCount: storeOrders.length,
          revenue:
            Math.round(paid.reduce((sum, order) => sum + order.total, 0) * 100) / 100,
        };
      }),
    );

    const result = paginate(items, { page: pagination.page, limit: pagination.limit });
    return {
      ...result,
      counts: {
        all: stores.length,
        active: stores.filter((store) => store.status === STORE_STATUS.ACTIVE).length,
        suspended: stores.filter((store) => store.status === STORE_STATUS.SUSPENDED).length,
      },
    };
  },

  async updateStoreStatus(userId, storeId, { status, reason }) {
    const store = await storeRepository.findById(storeId);
    if (!store) throw ApiError.notFound('Store not found.');
    if (store.ownerId === userId) {
      throw ApiError.badRequest('You cannot moderate your own store.');
    }
    const updated = await storeRepository.updateById(storeId, {
      status,
      statusReason: reason || '',
      updatedAt: nowIso(),
    });
    return updated;
  },

  async listProducts({ status, search, category, storeId, page, limit } = {}) {
    const pagination = getPagination({ page, limit }, { defaultLimit: 10, maxLimit: 50 });
    const [products, stores] = await Promise.all([
      productRepository.search({
        status: status || undefined,
        search,
        category: category || undefined,
        storeId: storeId || undefined,
        sort: 'newest',
      }),
      storeRepository.all(),
    ]);
    const storeMap = new Map(stores.map((store) => [store.id, store]));
    const items = products.map((product) => ({
      ...product,
      store: storeSummary(storeMap.get(product.storeId)),
    }));

    return {
      ...paginate(items, { page: pagination.page, limit: pagination.limit }),
      counts: {
        all: products.length,
      },
    };
  },

  async updateProductStatus(productId, { status }) {
    const product = await productRepository.findById(productId);
    if (!product) throw ApiError.notFound('Product not found.');
    return productRepository.updateById(productId, { status, updatedAt: nowIso() });
  },

  async deleteProduct(productId) {
    const product = await productRepository.findById(productId);
    if (!product) throw ApiError.notFound('Product not found.');
    await productRepository.deleteById(productId);
    await cartRepository.removeProductEverywhere(productId);
    return { message: 'Product removed from the marketplace.' };
  },

  async listOrders(query = {}) {
    return orderService.listForAdmin(query);
  },

  async getOrder(orderId) {
    return orderService.getForAdmin(orderId);
  },

};
