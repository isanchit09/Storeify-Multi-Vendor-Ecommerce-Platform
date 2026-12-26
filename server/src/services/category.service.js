import { PRODUCT_STATUS, STORE_STATUS } from '../constants/domain.js';
import { categoryRepository } from '../repositories/category.repository.js';
import { productRepository } from '../repositories/product.repository.js';
import { storeRepository } from '../repositories/store.repository.js';

export const categoryService = {
  async listPublic() {
    const [categories, stores, products] = await Promise.all([
      categoryRepository.all(),
      storeRepository.all(),
      productRepository.all(),
    ]);
    const activeStoreIds = new Set(
      stores.filter((store) => store.status === STORE_STATUS.ACTIVE).map((store) => store.id),
    );

    return categories.map((category) => ({
      ...category,
      productCount: products.filter(
        (product) =>
          product.status === PRODUCT_STATUS.ACTIVE &&
          activeStoreIds.has(product.storeId) &&
          product.category === category.name,
      ).length,
    }));
  },
};
