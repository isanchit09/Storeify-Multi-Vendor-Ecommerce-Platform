import { BaseRepository } from './base.repository.js';

class StoreRepository extends BaseRepository {
  constructor() {
    super('stores');
  }

  async findByOwnerId(ownerId) {
    return this.findOne((store) => store.ownerId === ownerId);
  }

  async findBySlug(slug) {
    return this.findOne((store) => store.slug === slug);
  }

  async slugExists(slug) {
    return Boolean(await this.findBySlug(slug));
  }

  async list({ status, category, search } = {}) {
    const term = String(search || '').toLowerCase().trim();
    const stores = await this.findMany(
      (store) =>
        (!status || store.status === status) &&
        (!category || store.category === category) &&
        (!term ||
          store.name.toLowerCase().includes(term) ||
          store.tagline.toLowerCase().includes(term) ||
          store.description.toLowerCase().includes(term)),
    );
    return stores.sort((a, b) => b.rating - a.rating);
  }

  async listActive() {
    return this.list({ status: 'active' });
  }

  async countByStatus(status) {
    return this.count((store) => store.status === status);
  }
}

export const storeRepository = new StoreRepository();
