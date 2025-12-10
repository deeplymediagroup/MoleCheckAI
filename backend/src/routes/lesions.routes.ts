// Lesions routes

import { Router } from 'express';
import multer from 'multer';
import { lesionsController } from '../controllers/lesions.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Configure multer for image upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// All routes require authentication
router.use(authenticate);

router.get('/', lesionsController.getLesions);
router.post('/', lesionsController.createLesion);
router.get('/:id', lesionsController.getLesion);
router.delete('/:id', lesionsController.deleteLesion);

// Photo routes
router.post('/:id/photos', upload.single('image'), lesionsController.uploadPhoto);
router.get('/:id/photos', lesionsController.getPhotos);
router.get('/:id/photos/:photoId', lesionsController.getPhoto);

export default router;
