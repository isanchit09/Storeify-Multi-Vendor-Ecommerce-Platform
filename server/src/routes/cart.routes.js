import { Router } from 'express';
import { cartController } from '../controllers/cart.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { cartAddSchema, cartUpdateSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate, authorize('customer'));

router.get('/', cartController.get);
router.post('/items', validate(cartAddSchema), cartController.addItem);
router.patch('/items/:productId', validate(cartUpdateSchema), cartController.updateItem);
router.delete('/items/:productId', cartController.removeItem);
router.delete('/', cartController.clear);

export default router;
