// Profiles controller

import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../types';

const prisma = new PrismaClient();

export const profilesController = {
  /**
   * GET /profiles
   * Get all profiles for current user
   */
  async getProfiles(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      const profiles = await prisma.profile.findMany({
        where: {
          userId: req.user.id,
        },
        include: {
          lesions: {
            include: {
              photos: {
                orderBy: { takenAt: 'desc' },
                take: 1,
              },
            },
          },
          _count: {
            select: {
              lesions: true,
              reminders: true,
            },
          },
        },
      });

      return res.json({
        success: true,
        data: profiles,
      });
    } catch (error) {
      console.error('Get profiles error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to get profiles',
      });
    }
  },

  /**
   * POST /profiles
   * Create a new profile (e.g., for family member)
   */
  async createProfile(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      const { label, relation, notes } = req.body;

      if (!label) {
        return res.status(400).json({
          success: false,
          error: 'Label is required',
        });
      }

      // Check premium status for multiple profiles
      if (req.user.subscriptionStatus !== 'PREMIUM') {
        const existingProfiles = await prisma.profile.count({
          where: { userId: req.user.id },
        });

        if (existingProfiles >= 1) {
          return res.status(403).json({
            success: false,
            error: 'Premium subscription required for multiple profiles',
            code: 'PREMIUM_REQUIRED',
          });
        }
      }

      const profile = await prisma.profile.create({
        data: {
          userId: req.user.id,
          label,
          relation: relation || 'OTHER',
          notes,
        },
      });

      return res.status(201).json({
        success: true,
        data: profile,
      });
    } catch (error) {
      console.error('Create profile error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to create profile',
      });
    }
  },

  /**
   * PATCH /profiles/:id
   * Update a profile
   */
  async updateProfile(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      const { id } = req.params;
      const { label, relation, notes } = req.body;

      // Check ownership
      const profile = await prisma.profile.findFirst({
        where: {
          id,
          userId: req.user.id,
        },
      });

      if (!profile) {
        return res.status(404).json({
          success: false,
          error: 'Profile not found',
        });
      }

      const updated = await prisma.profile.update({
        where: { id },
        data: {
          label,
          relation,
          notes,
        },
      });

      return res.json({
        success: true,
        data: updated,
      });
    } catch (error) {
      console.error('Update profile error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to update profile',
      });
    }
  },
};
