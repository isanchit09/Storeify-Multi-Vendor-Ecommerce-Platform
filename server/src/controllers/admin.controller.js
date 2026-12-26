import { adminService } from '../services/admin.service.js';
import { analyticsService } from '../services/analytics.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/respond.js';

export const adminController = {
  stats: asyncHandler(async (req, res) => {
    return ok(res, await analyticsService.getAdminDashboard());
  }),

  listUsers: asyncHandler(async (req, res) => {
    return ok(res, await adminService.listUsers(req.query));
  }),

  updateUserStatus: asyncHandler(async (req, res) => {
    return ok(
      res,
      await adminService.updateUserStatus(req.user, req.params.id, req.body),
    );
  }),

  listStores: asyncHandler(async (req, res) => {
    return ok(res, await adminService.listStores(req.query));
  }),

  updateStoreStatus: asyncHandler(async (req, res) => {
    return ok(
      res,
      await adminService.updateStoreStatus(req.user.id, req.params.id, req.body),
    );
  }),

  listProducts: asyncHandler(async (req, res) => {
    return ok(res, await adminService.listProducts(req.query));
  }),

  updateProductStatus: asyncHandler(async (req, res) => {
    return ok(res, await adminService.updateProductStatus(req.params.id, req.body));
  }),

  deleteProduct: asyncHandler(async (req, res) => {
    return ok(res, await adminService.deleteProduct(req.params.id));
  }),

  listOrders: asyncHandler(async (req, res) => {
    return ok(res, await adminService.listOrders(req.query));
  }),

  getOrder: asyncHandler(async (req, res) => {
    return ok(res, await adminService.getOrder(req.params.id));
  }),
};
