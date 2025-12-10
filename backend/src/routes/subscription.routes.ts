// Subscription routes

import { Router } from 'express';
import { subscriptionController } from '../controllers/subscription.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/status', subscriptionController.getStatus);
router.post('/upgrade', subscriptionController.upgrade);
router.post('/cancel', subscriptionController.cancel);

export default router;
