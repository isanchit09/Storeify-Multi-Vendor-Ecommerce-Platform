import { Router } from 'express';
import { catalogController } from '../controllers/catalog.controller.js';

const router = Router();

router.get('/categories', catalogController.categories);
router.get('/stores', catalogController.stores);
router.get('/stores/:slug', catalogController.storefront);
router.get('/products', catalogController.products);
router.get('/products/featured', catalogController.featuredProducts);
router.get('/products/:id', catalogController.product);

export default router;
