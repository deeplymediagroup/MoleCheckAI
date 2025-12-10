// Doctor Reports routes

import { Router } from 'express';
import { reportsController } from '../controllers/reports.controller';
import { authenticate, requirePremium } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', reportsController.getReports);
router.post('/:profileId', requirePremium, reportsController.generateReport);
router.get('/:id', reportsController.getReport);

export default router;
