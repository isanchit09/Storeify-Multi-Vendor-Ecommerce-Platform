import { cartService } from '../services/cart.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/respond.js';

export const cartController = {
  get: asyncHandler(async (req, res) => {
    return ok(res, await cartService.getCart(req.user.id));
  }),

  addItem: asyncHandler(async (req, res) => {
    return ok(res, await cartService.addItem(req.user.id, req.body));
  }),

  updateItem: asyncHandler(async (req, res) => {
    return ok(
      res,
      await cartService.updateItem(req.user.id, req.params.productId, req.body.quantity),
    );
  }),

  removeItem: asyncHandler(async (req, res) => {
    return ok(res, await cartService.removeItem(req.user.id, req.params.productId));
  }),

  clear: asyncHandler(async (req, res) => {
    return ok(res, await cartService.clear(req.user.id));
  }),
};
