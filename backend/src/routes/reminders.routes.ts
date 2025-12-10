// Reminders routes

import { Router } from 'express';
import { remindersController } from '../controllers/reminders.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', remindersController.getReminders);
router.post('/', remindersController.createReminder);
router.patch('/:id', remindersController.updateReminder);
router.delete('/:id', remindersController.deleteReminder);

export default router;
