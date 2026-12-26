import { orderService } from '../services/order.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, created } from '../utils/respond.js';

export const orderController = {
  checkout: asyncHandler(async (req, res) => {
    const orders = await orderService.checkout(req.user, req.body);
    return created(res, { orders });
  }),

  listMine: asyncHandler(async (req, res) => {
    return ok(res, await orderService.listForCustomer(req.user.id, req.query));
  }),

  getMine: asyncHandler(async (req, res) => {
    return ok(res, await orderService.getForCustomer(req.user.id, req.params.id));
  }),

  cancelMine: asyncHandler(async (req, res) => {
    return ok(
      res,
      await orderService.cancelForCustomer(req.user.id, req.params.id, req.body.reason),
    );
  }),

  listMerchant: asyncHandler(async (req, res) => {
    return ok(res, await orderService.listForMerchant(req.user.id, req.query));
  }),

  getMerchant: asyncHandler(async (req, res) => {
    return ok(res, await orderService.getForMerchant(req.user.id, req.params.id));
  }),

  updateMerchantStatus: asyncHandler(async (req, res) => {
    return ok(
      res,
      await orderService.updateStatusForMerchant(req.user.id, req.params.id, req.body),
    );
  }),
};
