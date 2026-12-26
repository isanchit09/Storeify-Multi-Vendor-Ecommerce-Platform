import { Router } from 'express';
import { adminController } from '../controllers/admin.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  productStatusSchema,
  storeStatusSchema,
  userStatusSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/stats', adminController.stats);

router.get('/users', adminController.listUsers);
router.patch('/users/:id/status', validate(userStatusSchema), adminController.updateUserStatus);

router.get('/stores', adminController.listStores);
router.patch(
  '/stores/:id/status',
  validate(storeStatusSchema),
  adminController.updateStoreStatus,
);

router.get('/products', adminController.listProducts);
router.patch(
  '/products/:id/status',
  validate(productStatusSchema),
  adminController.updateProductStatus,
);
router.delete('/products/:id', adminController.deleteProduct);

router.get('/orders', adminController.listOrders);
router.get('/orders/:id', adminController.getOrder);

export default router;
