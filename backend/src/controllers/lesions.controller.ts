// Lesions controller

import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../types';
import { config } from '../config';
import { storageService } from '../services/storage.service';
import { aiRiskService } from '../services/ai-risk.service';

const prisma = new PrismaClient();

export const lesionsController = {
  /**
   * GET /lesions
   * Get all lesions for a profile
   */
  async getLesions(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      const { profileId } = req.query;

      if (!profileId || typeof profileId !== 'string') {
        return res.status(400).json({
          success: false,
          error: 'profileId is required',
        });
      }

      // Check profile ownership
      const profile = await prisma.profile.findFirst({
        where: {
          id: profileId,
          userId: req.user.id,
        },
      });

      if (!profile) {
        return res.status(404).json({
          success: false,
          error: 'Profile not found',
        });
      }

      const lesions = await prisma.lesion.findMany({
        where: {
          profileId,
        },
        include: {
          photos: {
            orderBy: { takenAt: 'desc' },
            take: 3, // Recent photos
          },
          _count: {
            select: {
              photos: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      return res.json({
        success: true,
        data: lesions,
      });
    } catch (error) {
      console.error('Get lesions error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to get lesions',
      });
    }
  },

  /**
   * POST /lesions
   * Create a new lesion/mole to track
   */
  async createLesion(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      const { profileId, label, locationHint, isSingleMole } = req.body;

      if (!profileId || !label) {
        return res.status(400).json({
          success: false,
          error: 'profileId and label are required',
        });
      }

      // Check profile ownership
      const profile = await prisma.profile.findFirst({
        where: {
          id: profileId,
          userId: req.user.id,
        },
      });

      if (!profile) {
        return res.status(404).json({
          success: false,
          error: 'Profile not found',
        });
      }

      // Check free tier limit
      if (req.user.subscriptionStatus !== 'PREMIUM') {
        const existingLesions = await prisma.lesion.count({
          where: { profileId },
        });

        if (existingLesions >= config.freeTier.maxLesions) {
          return res.status(403).json({
            success: false,
            error: `Free tier allows tracking ${config.freeTier.maxLesions} lesion. Upgrade to Premium for unlimited tracking.`,
            code: 'PREMIUM_REQUIRED',
          });
        }
      }

      const lesion = await prisma.lesion.create({
        data: {
          profileId,
          label,
          locationHint,
          isSingleMole: isSingleMole !== false,
        },
      });

      return res.status(201).json({
        success: true,
        data: lesion,
      });
    } catch (error) {
      console.error('Create lesion error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to create lesion',
      });
    }
  },

  /**
   * GET /lesions/:id
   * Get lesion details with all photos
   */
  async getLesion(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      const { id } = req.params;

      const lesion = await prisma.lesion.findFirst({
        where: {
          id,
          profile: {
            userId: req.user.id,
          },
        },
        include: {
          photos: {
            orderBy: { takenAt: 'desc' },
          },
          profile: true,
        },
      });

      if (!lesion) {
        return res.status(404).json({
          success: false,
          error: 'Lesion not found',
        });
      }

      return res.json({
        success: true,
        data: lesion,
      });
    } catch (error) {
      console.error('Get lesion error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to get lesion',
      });
    }
  },

  /**
   * DELETE /lesions/:id
   * Delete a lesion and all its photos
   */
  async deleteLesion(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      const { id } = req.params;

      const lesion = await prisma.lesion.findFirst({
        where: {
          id,
          profile: {
            userId: req.user.id,
          },
        },
        include: {
          photos: true,
        },
      });

      if (!lesion) {
        return res.status(404).json({
          success: false,
          error: 'Lesion not found',
        });
      }

      // Delete photos from storage (async, don't wait)
      for (const photo of lesion.photos) {
        storageService.deleteImage(photo.imageUrl).catch(err => {
          console.error('Failed to delete image:', err);
        });
      }

      // Delete lesion (cascade deletes photos from DB)
      await prisma.lesion.delete({
        where: { id },
      });

      return res.json({
        success: true,
        message: 'Lesion deleted successfully',
      });
    } catch (error) {
      console.error('Delete lesion error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to delete lesion',
      });
    }
  },

  /**
   * POST /lesions/:id/photos
   * Upload a photo for a lesion and run AI risk assessment
   */
  async uploadPhoto(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      const { id } = req.params;
      const { note } = req.body;
      const file = req.file;

      if (!file) {
        return res.status(400).json({
          success: false,
          error: 'No image file provided',
        });
      }

      // Check lesion ownership
      const lesion = await prisma.lesion.findFirst({
        where: {
          id,
          profile: {
            userId: req.user.id,
          },
        },
        include: {
          photos: {
            orderBy: { takenAt: 'desc' },
            take: 1,
          },
        },
      });

      if (!lesion) {
        return res.status(404).json({
          success: false,
          error: 'Lesion not found',
        });
      }

      // Upload image to storage
      const imageUrl = await storageService.uploadImage(file, 'lesion-photos');

      // Run AI risk assessment
      const aiResult = await aiRiskService.assessRisk(imageUrl, {
        locationHint: lesion.locationHint || undefined,
        note: note || undefined,
        previousRiskLevel: lesion.photos[0]?.aiRiskLevel || undefined,
      });

      // Save photo with AI results
      const photo = await prisma.lesionPhoto.create({
        data: {
          lesionId: id,
          imageUrl,
          note,
          aiRiskLevel: aiResult.riskLevel.toUpperCase() as any,
          aiSummaryTitle: aiResult.title,
          aiSummaryMessage: aiResult.message,
          abcdeJson: JSON.stringify(aiResult.abcdeFlags),
        },
      });

      return res.status(201).json({
        success: true,
        data: {
          photo,
          aiResult,
        },
      });
    } catch (error) {
      console.error('Upload photo error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to upload photo',
      });
    }
  },

  /**
   * GET /lesions/:id/photos
   * Get all photos for a lesion (timeline)
   */
  async getPhotos(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      const { id } = req.params;

      // Check lesion ownership
      const lesion = await prisma.lesion.findFirst({
        where: {
          id,
          profile: {
            userId: req.user.id,
          },
        },
      });

      if (!lesion) {
        return res.status(404).json({
          success: false,
          error: 'Lesion not found',
        });
      }

      const photos = await prisma.lesionPhoto.findMany({
        where: { lesionId: id },
        orderBy: { takenAt: 'desc' },
      });

      return res.json({
        success: true,
        data: photos,
      });
    } catch (error) {
      console.error('Get photos error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to get photos',
      });
    }
  },

  /**
   * GET /lesions/:id/photos/:photoId
   * Get photo detail
   */
  async getPhoto(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      const { id, photoId } = req.params;

      const photo = await prisma.lesionPhoto.findFirst({
        where: {
          id: photoId,
          lesionId: id,
          lesion: {
            profile: {
              userId: req.user.id,
            },
          },
        },
        include: {
          lesion: true,
        },
      });

      if (!photo) {
        return res.status(404).json({
          success: false,
          error: 'Photo not found',
        });
      }

      return res.json({
        success: true,
        data: photo,
      });
    } catch (error) {
      console.error('Get photo error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to get photo',
      });
    }
  },
};
