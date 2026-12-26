import { BaseRepository } from './base.repository.js';

class CategoryRepository extends BaseRepository {
  constructor() {
    super('categories');
  }

  async findBySlug(slug) {
    return this.findOne((category) => category.slug === slug);
  }

  async listFeatured() {
    return this.findMany((category) => category.featured);
  }
}

export const categoryRepository = new CategoryRepository();
