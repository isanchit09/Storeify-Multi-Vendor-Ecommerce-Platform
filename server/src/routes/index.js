import { Router } from 'express';
import { dbMeta } from '../data/database.js';
import { env } from '../config/env.js';
import adminRoutes from './admin.routes.js';
import authRoutes from './auth.routes.js';
import cartRoutes from './cart.routes.js';
import catalogRoutes from './catalog.routes.js';
import merchantRoutes from './merchant.routes.js';
import orderRoutes from './order.routes.js';
import uploadRoutes from './upload.routes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      environment: env.nodeEnv,
      uptime: Math.round(process.uptime()),
      seededAt: dbMeta().seededAt,
    },
  });
});

router.use('/auth', authRoutes);
router.use('/', catalogRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/merchant', merchantRoutes);
router.use('/admin', adminRoutes);
router.use('/uploads', uploadRoutes);

export default router;
