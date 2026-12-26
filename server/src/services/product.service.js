import { PRODUCT_STATUS, STORE_STATUS } from '../constants/domain.js';
import { cartRepository } from '../repositories/cart.repository.js';
import { categoryRepository } from '../repositories/category.repository.js';
import { productRepository } from '../repositories/product.repository.js';
import { storeRepository } from '../repositories/store.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { createId, nowIso, roundMoney } from '../utils/helpers.js';
import { getPagination, paginate } from '../utils/pagination.js';
import { storeService } from './store.service.js';

const storeSummary = (store) =>
  store
    ? {
        id: store.id,
        name: store.name,
        slug: store.slug,
        logo: store.logo,
        rating: store.rating,
        status: store.status,
      }
    : null;

const enrich = (product, store) => ({ ...product, store: storeSummary(store) });

const parseNumber = (value) => {
  if (value === undefined || value === null || value === '') return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
};

const ALLOWED_SORTS = new Set(['newest', 'price_asc', 'price_desc', 'rating', 'popular']);

const normalizePayload = (payload) => ({
  ...payload,
  name: payload.name?.trim(),
  sku: payload.sku?.trim().toUpperCase(),
  description: payload.description?.trim(),
  category: payload.category?.trim(),
  price: payload.price !== undefined ? roundMoney(payload.price) : undefined,
  compareAtPrice:
    payload.compareAtPrice === undefined
      ? undefined
      : payload.compareAtPrice === null || payload.compareAtPrice === ''
        ? null
        : roundMoney(payload.compareAtPrice),
  ...(payload.tags !== undefined
    ? { tags: payload.tags.map((tag) => tag.trim()).filter(Boolean) }
    : {}),
  ...(payload.highlights !== undefined
    ? { highlights: payload.highlights.map((item) => item.trim()).filter(Boolean) }
    : {}),
});

const assertPricing = (product) => {
  if (product.compareAtPrice !== null && product.compareAtPrice !== undefined) {
    if (product.compareAtPrice <= product.price) {
      throw ApiError.badRequest('Compare-at price must be higher than the selling price.', [
        { field: 'compareAtPrice', message: 'Must be higher than the selling price' },
      ]);
    }
  }
};

export const productService = {
  async listPublic(query) {
    const pagination = getPagination(query);
    const activeStores = await storeRepository.list({ status: STORE_STATUS.ACTIVE });
    const storeIds = activeStores.map((store) => store.id);
    const storeMap = new Map(activeStores.map((store) => [store.id, store]));

    let storeIdsFilter = storeIds;
    if (query.storeId) {
      if (!storeMap.has(query.storeId)) {
        return { items: [], meta: { page: 1, limit: pagination.limit, total: 0, totalPages: 1 } };
      }
      storeIdsFilter = [query.storeId];
    }

    const products = await productRepository.search({
      storeIds: storeIdsFilter,
      category: query.category,
      search: query.q,
      minPrice: parseNumber(query.minPrice),
      maxPrice: parseNumber(query.maxPrice),
      sort: ALLOWED_SORTS.has(query.sort) ? query.sort : 'popular',
      status: PRODUCT_STATUS.ACTIVE,
    });

    const pageItems = paginate(products, {
      page: pagination.page,
      limit: pagination.limit,
      total: products.length,
    });

    return {
      items: pageItems.items.map((product) => enrich(product, storeMap.get(product.storeId))),
      meta: pageItems.meta,
    };
  },

  async getFeatured(limit = 8) {
    const activeStores = await storeRepository.list({ status: STORE_STATUS.ACTIVE });
    const storeMap = new Map(activeStores.map((store) => [store.id, store]));
    const products = await productRepository.search({
      storeIds: activeStores.map((store) => store.id),
      status: PRODUCT_STATUS.ACTIVE,
      sort: 'popular',
    });
    return products
      .slice(0, Math.min(Number(limit) || 8, 16))
      .map((product) => enrich(product, storeMap.get(product.storeId)));
  },

  async getPublicById(id) {
    const product = await productRepository.findById(id);
    if (!product || product.status !== PRODUCT_STATUS.ACTIVE) {
      throw ApiError.notFound('This product is not available.');
    }
    const store = await storeRepository.findById(product.storeId);
    if (!store || store.status !== STORE_STATUS.ACTIVE) {
      throw ApiError.notFound('This product is not available.');
    }

    const activeStores = await storeRepository.list({ status: STORE_STATUS.ACTIVE });
    const activeIds = activeStores.map((item) => item.id);
    const storeMap = new Map(activeStores.map((item) => [item.id, item]));
    const sameCategory = await productRepository.search({
      storeIds: activeIds,
      category: product.category,
      status: PRODUCT_STATUS.ACTIVE,
      sort: 'popular',
    });

    return {
      product: enrich(product, store),
      related: sameCategory
        .filter((item) => item.id !== product.id)
        .slice(0, 4)
        .map((item) => enrich(item, storeMap.get(item.storeId))),
      categories: await categoryRepository.all(),
    };
  },

  async listForMerchant(userId, query) {
    const store = await storeService.requireMerchantStore(userId);
    const pagination = getPagination(query);
    const products = await productRepository.search({
      storeId: store.id,
      status: query.status || undefined,
      category: query.category || undefined,
      search: query.q,
      sort: ALLOWED_SORTS.has(query.sort) ? query.sort : 'newest',
    });
    const result = paginate(products, { page: pagination.page, limit: pagination.limit });
    return {
      items: result.items,
      meta: result.meta,
    };
  },

  async getMerchantProduct(userId, productId) {
    const store = await storeService.requireMerchantStore(userId);
    const product = await productRepository.findById(productId);
    if (!product || product.storeId !== store.id) {
      throw ApiError.notFound('Product not found.');
    }
    return product;
  },

  async createForMerchant(userId, rawPayload) {
    const store = await storeService.requireMerchantStore(userId);
    if (store.status === STORE_STATUS.SUSPENDED) {
      throw ApiError.forbidden('Your store is suspended. You cannot add products right now.');
    }
    const payload = normalizePayload(rawPayload);
    assertPricing(payload);

    if (await productRepository.findBySku(store.id, payload.sku)) {
      throw ApiError.conflict('A product with this SKU already exists in your store.', [
        { field: 'sku', message: 'SKU must be unique in your store' },
      ]);
    }

    const timestamp = nowIso();
    return productRepository.create({
      id: createId('prd'),
      storeId: store.id,
      name: payload.name,
      sku: payload.sku,
      category: payload.category,
      price: payload.price,
      compareAtPrice: payload.compareAtPrice ?? null,
      stock: payload.stock,
      images: payload.images,
      status: payload.status,
      tags: payload.tags ?? [],
      highlights: payload.highlights ?? [],
      description: payload.description,
      rating: 0,
      reviewCount: 0,
      soldCount: 0,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  },

  async updateForMerchant(userId, productId, rawPayload) {
    const store = await storeService.requireMerchantStore(userId);
    const existing = await productRepository.findById(productId);
    if (!existing || existing.storeId !== store.id) {
      throw ApiError.notFound('Product not found.');
    }

    const payload = normalizePayload(rawPayload);
    const definedPayload = Object.fromEntries(
      Object.entries(payload).filter(([, value]) => value !== undefined),
    );
    const merged = { ...existing, ...definedPayload };
    assertPricing(merged);

    if (payload.sku && payload.sku !== existing.sku) {
      const match = await productRepository.findBySku(store.id, payload.sku);
      if (match) {
        throw ApiError.conflict('A product with this SKU already exists in your store.', [
          { field: 'sku', message: 'SKU must be unique in your store' },
        ]);
      }
    }

    const updates = {
      ...payload,
      updatedAt: nowIso(),
    };
    // Undefined values should not wipe existing fields.
    Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);

    return productRepository.updateById(productId, updates);
  },

  async deleteForMerchant(userId, productId) {
    const store = await storeService.requireMerchantStore(userId);
    const product = await productRepository.findById(productId);
    if (!product || product.storeId !== store.id) {
      throw ApiError.notFound('Product not found.');
    }
    await productRepository.deleteById(productId);
    await cartRepository.removeProductEverywhere(productId);
    return { message: 'Product deleted.' };
  },
};
