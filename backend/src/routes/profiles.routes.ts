// Profiles routes

import { Router } from 'express';
import { profilesController } from '../controllers/profiles.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', profilesController.getProfiles);
router.post('/', profilesController.createProfile);
router.patch('/:id', profilesController.updateProfile);

export default router;
