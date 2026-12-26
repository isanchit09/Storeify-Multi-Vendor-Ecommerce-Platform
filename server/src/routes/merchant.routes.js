import { Router } from 'express';
import { dashboardController } from '../controllers/dashboard.controller.js';
import { orderController } from '../controllers/order.controller.js';
import { productController } from '../controllers/product.controller.js';
import { storeController } from '../controllers/store.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  orderStatusSchema,
  productCreateSchema,
  productUpdateSchema,
  storeUpdateSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(authenticate, authorize('merchant'));

router.get('/stats', dashboardController.merchantStats);

router.get('/store', storeController.getMine);
router.put('/store', validate(storeUpdateSchema), storeController.updateMine);

router.get('/products', productController.listMine);
router.post('/products', validate(productCreateSchema), productController.create);
router.get('/products/:id', productController.getMine);
router.patch('/products/:id', validate(productUpdateSchema), productController.update);
router.delete('/products/:id', productController.remove);

router.get('/orders', orderController.listMerchant);
router.get('/orders/:id', orderController.getMerchant);
router.patch(
  '/orders/:id/status',
  validate(orderStatusSchema),
  orderController.updateMerchantStatus,
);

export default router;
