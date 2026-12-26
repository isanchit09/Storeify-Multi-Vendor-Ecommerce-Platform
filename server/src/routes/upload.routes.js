import { Router } from 'express';
import { uploadController } from '../controllers/upload.controller.js';
import { authenticate } from '../middleware/auth.js';
import { uploadLimiter } from '../middleware/rateLimiters.js';
import { singleImageUpload } from '../middleware/upload.js';

const router = Router();

router.post('/', authenticate, uploadLimiter, singleImageUpload, uploadController.image);

export default router;
