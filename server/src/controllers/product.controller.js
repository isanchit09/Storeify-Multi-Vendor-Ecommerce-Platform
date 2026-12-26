import { productService } from '../services/product.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, created } from '../utils/respond.js';

export const productController = {
  listMine: asyncHandler(async (req, res) => {
    return ok(res, await productService.listForMerchant(req.user.id, req.query));
  }),

  getMine: asyncHandler(async (req, res) => {
    return ok(res, await productService.getMerchantProduct(req.user.id, req.params.id));
  }),

  create: asyncHandler(async (req, res) => {
    return created(res, await productService.createForMerchant(req.user.id, req.body));
  }),

  update: asyncHandler(async (req, res) => {
    return ok(res, await productService.updateForMerchant(req.user.id, req.params.id, req.body));
  }),

  remove: asyncHandler(async (req, res) => {
    return ok(res, await productService.deleteForMerchant(req.user.id, req.params.id));
  }),
};
