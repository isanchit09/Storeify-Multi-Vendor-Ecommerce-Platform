import { PRODUCT_STATUS, STORE_STATUS } from '../constants/domain.js';
import { productRepository } from '../repositories/product.repository.js';
import { storeRepository } from '../repositories/store.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { nowIso } from '../utils/helpers.js';
import { getPagination, paginate } from '../utils/pagination.js';

const presentStore = (store, extra = {}) => {
  if (!store) return null;
  const { ownerId, ...rest } = store;
  return { ...rest, ...extra };
};

const withProductCount = async (store) => {
  const [productCount, owner] = await Promise.all([
    productRepository.countActiveByStore(store.id),
    userRepository.findById(store.ownerId),
  ]);
  return presentStore(store, { productCount, ownerName: owner?.name || 'Independent seller' });
};

export const storeService = {
  async listPublic({ search, category, page, limit } = {}) {
    const pagination = getPagination({ page, limit }, { defaultLimit: 12 });
    const stores = await storeRepository.list({
      status: STORE_STATUS.ACTIVE,
      category,
      search,
    });
    const total = stores.length;
    const pageItems = stores.slice(
      (pagination.page - 1) * pagination.limit,
      pagination.page * pagination.limit,
    );
    const items = await Promise.all(pageItems.map(withProductCount));
    return {
      items,
      meta: {
        page: pagination.page,
        limit: pagination.limit,
        total,
        totalPages: Math.max(Math.ceil(total / pagination.limit), 1),
      },
    };
  },

  async getStorefront(slug) {
    const store = await storeRepository.findBySlug(slug);
    if (!store || store.status !== STORE_STATUS.ACTIVE) {
      throw ApiError.notFound('This store is not available.');
    }

    const [owner, products] = await Promise.all([
      userRepository.findById(store.ownerId),
      productRepository.listByStore(store.id, { status: PRODUCT_STATUS.ACTIVE }),
    ]);

    return {
      store: presentStore(store, {
        ownerName: owner?.name || 'Independent seller',
        productCount: products.length,
      }),
      products: products.map((product) => ({
        ...product,
        store: {
          id: store.id,
          name: store.name,
          slug: store.slug,
          logo: store.logo,
          rating: store.rating,
          status: store.status,
        },
      })),
    };
  },

  /** Resolves the signed-in merchant's store or fails with a helpful message. */
  async requireMerchantStore(userId) {
    const store = await storeRepository.findByOwnerId(userId);
    if (!store) {
      throw ApiError.notFound('You do not have a store yet. Contact support to finish onboarding.');
    }
    return store;
  },

  async getMerchantStore(userId) {
    const store = await this.requireMerchantStore(userId);
    const [productCount, activeProductCount] = await Promise.all([
      productRepository.countByStore(store.id),
      productRepository.countActiveByStore(store.id),
    ]);
    return presentStore(store, { productCount, activeProductCount });
  },

  async updateMerchantStore(userId, payload) {
    const store = await this.requireMerchantStore(userId);
    const updated = await storeRepository.updateById(store.id, {
      name: payload.name.trim(),
      tagline: payload.tagline.trim(),
      description: payload.description.trim(),
      category: payload.category.trim(),
      email: payload.email.trim().toLowerCase(),
      phone: payload.phone.trim(),
      logo: payload.logo || null,
      banner: payload.banner || null,
      address: {
        line1: payload.address?.line1 || '',
        city: payload.address?.city || '',
        state: payload.address?.state || '',
        postalCode: payload.address?.postalCode || '',
        country: payload.address?.country || '',
      },
      updatedAt: nowIso(),
    });
    return presentStore(updated);
  },
};
