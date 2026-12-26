import { analyticsService } from '../services/analytics.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/respond.js';

export const dashboardController = {
  merchantStats: asyncHandler(async (req, res) => {
    return ok(res, await analyticsService.getMerchantDashboard(req.user.id));
  }),
};
