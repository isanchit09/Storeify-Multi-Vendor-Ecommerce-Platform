import { storeService } from '../services/store.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/respond.js';

export const storeController = {
  getMine: asyncHandler(async (req, res) => {
    return ok(res, await storeService.getMerchantStore(req.user.id));
  }),

  updateMine: asyncHandler(async (req, res) => {
    return ok(res, await storeService.updateMerchantStore(req.user.id, req.body));
  }),
};
