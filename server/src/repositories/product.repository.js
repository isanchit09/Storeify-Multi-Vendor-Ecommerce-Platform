import { PRODUCT_STATUS } from '../constants/domain.js';
import { BaseRepository } from './base.repository.js';

const SORTERS = {
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
  popular: (a, b) => b.soldCount - a.soldCount,
};

class ProductRepository extends BaseRepository {
  constructor() {
    super('products');
  }

  /**
   * @param {object} filters
   * @param {string[]} [filters.storeIds] restrict to these stores (e.g. active stores only)
   * @param {string} [filters.storeId]
   * @param {string} [filters.category]
   * @param {string} [filters.status]
   * @param {string} [filters.search]
   * @param {number} [filters.minPrice]
   * @param {number} [filters.maxPrice]
   * @param {string} [filters.sort]
   */
  async search({
    storeIds,
    storeId,
    category,
    status,
    search,
    minPrice,
    maxPrice,
    sort = 'popular',
  } = {}) {
    const term = String(search || '').toLowerCase().trim();
    const products = await this.findMany((product) => {
      if (storeId && product.storeId !== storeId) return false;
      if (storeIds && !storeIds.includes(product.storeId)) return false;
      if (status && product.status !== status) return false;
      if (category && product.category !== category) return false;
      if (minPrice !== undefined && product.price < minPrice) return false;
      if (maxPrice !== undefined && product.price > maxPrice) return false;
      if (!term) return true;
      const haystack = [
        product.name,
        product.description,
        product.category,
        product.sku,
        ...(product.tags || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });

    return products.sort(SORTERS[sort] || SORTERS.popular);
  }

  async findBySku(storeId, sku) {
    const normalized = String(sku || '').toLowerCase().trim();
    return this.findOne(
      (product) => product.storeId === storeId && product.sku.toLowerCase() === normalized,
    );
  }

  async listByStore(storeId, { status } = {}) {
    return this.search({ storeId, status, sort: 'newest' });
  }

  async countByStore(storeId) {
    return this.count((product) => product.storeId === storeId);
  }

  async countActiveByStore(storeId) {
    return this.count(
      (product) => product.storeId === storeId && product.status === PRODUCT_STATUS.ACTIVE,
    );
  }

  async listLowStock(storeId, threshold = 5) {
    const products = await this.findMany(
      (product) => product.storeId === storeId && product.stock <= threshold,
    );
    return products.sort((a, b) => a.stock - b.stock);
  }

  async countLowStock(storeId, threshold = 5) {
    return this.count((product) => product.storeId === storeId && product.stock <= threshold);
  }

  async findByIds(ids) {
    const set = new Set(ids);
    return this.findMany((product) => set.has(product.id));
  }

  async countByStatus(status) {
    return this.count((product) => product.status === status);
  }
}

export const productRepository = new ProductRepository();
