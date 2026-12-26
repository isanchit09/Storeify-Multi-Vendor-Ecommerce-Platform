import { categoryService } from '../services/category.service.js';
import { productService } from '../services/product.service.js';
import { storeService } from '../services/store.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/respond.js';

export const catalogController = {
  categories: asyncHandler(async (req, res) => {
    return ok(res, await categoryService.listPublic());
  }),

  stores: asyncHandler(async (req, res) => {
    return ok(res, await storeService.listPublic(req.query));
  }),

  storefront: asyncHandler(async (req, res) => {
    return ok(res, await storeService.getStorefront(req.params.slug));
  }),

  products: asyncHandler(async (req, res) => {
    return ok(res, await productService.listPublic(req.query));
  }),

  featuredProducts: asyncHandler(async (req, res) => {
    return ok(res, await productService.getFeatured(req.query.limit));
  }),

  product: asyncHandler(async (req, res) => {
    return ok(res, await productService.getPublicById(req.params.id));
  }),
};
