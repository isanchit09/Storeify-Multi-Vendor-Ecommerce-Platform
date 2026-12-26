import { Router } from 'express';
import { orderController } from '../controllers/order.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { cancelOrderSchema, checkoutSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate, authorize('customer'));

router.post('/', validate(checkoutSchema), orderController.checkout);
router.get('/', orderController.listMine);
router.get('/:id', orderController.getMine);
router.patch('/:id/cancel', validate(cancelOrderSchema), orderController.cancelMine);

export default router;
