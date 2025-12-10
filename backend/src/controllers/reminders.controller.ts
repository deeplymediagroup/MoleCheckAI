// Reminders controller

import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../types';

const prisma = new PrismaClient();

export const remindersController = {
  /**
   * GET /reminders
   * Get all reminders for current user
   */
  async getReminders(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      const { profileId } = req.query;

      const whereClause: any = {
        profile: {
          userId: req.user.id,
        },
      };

      if (profileId && typeof profileId === 'string') {
        whereClause.profileId = profileId;
      }

      const reminders = await prisma.reminder.findMany({
        where: whereClause,
        include: {
          profile: true,
          lesion: true,
        },
        orderBy: {
          nextAt: 'asc',
        },
      });

      return res.json({
        success: true,
        data: reminders,
      });
    } catch (error) {
      console.error('Get reminders error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to get reminders',
      });
    }
  },

  /**
   * POST /reminders
   * Create a new reminder
   */
  async createReminder(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      const { profileId, lesionId, title, frequency, nextAt } = req.body;

      if (!profileId || !title || !nextAt) {
        return res.status(400).json({
          success: false,
          error: 'profileId, title, and nextAt are required',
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

      // If lesionId provided, verify ownership
      if (lesionId) {
        const lesion = await prisma.lesion.findFirst({
          where: {
            id: lesionId,
            profileId,
          },
        });

        if (!lesion) {
          return res.status(404).json({
            success: false,
            error: 'Lesion not found',
          });
        }
      }

      const reminder = await prisma.reminder.create({
        data: {
          profileId,
          lesionId: lesionId || null,
          title,
          frequency: frequency || 'MONTHLY',
          nextAt: new Date(nextAt),
        },
        include: {
          profile: true,
          lesion: true,
        },
      });

      return res.status(201).json({
        success: true,
        data: reminder,
      });
    } catch (error) {
      console.error('Create reminder error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to create reminder',
      });
    }
  },

  /**
   * PATCH /reminders/:id
   * Update a reminder
   */
  async updateReminder(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      const { id } = req.params;
      const { title, frequency, nextAt } = req.body;

      // Check ownership
      const reminder = await prisma.reminder.findFirst({
        where: {
          id,
          profile: {
            userId: req.user.id,
          },
        },
      });

      if (!reminder) {
        return res.status(404).json({
          success: false,
          error: 'Reminder not found',
        });
      }

      const updated = await prisma.reminder.update({
        where: { id },
        data: {
          title,
          frequency,
          nextAt: nextAt ? new Date(nextAt) : undefined,
        },
        include: {
          profile: true,
          lesion: true,
        },
      });

      return res.json({
        success: true,
        data: updated,
      });
    } catch (error) {
      console.error('Update reminder error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to update reminder',
      });
    }
  },

  /**
   * DELETE /reminders/:id
   * Delete a reminder
   */
  async deleteReminder(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      const { id } = req.params;

      // Check ownership
      const reminder = await prisma.reminder.findFirst({
        where: {
          id,
          profile: {
            userId: req.user.id,
          },
        },
      });

      if (!reminder) {
        return res.status(404).json({
          success: false,
          error: 'Reminder not found',
        });
      }

      await prisma.reminder.delete({
        where: { id },
      });

      return res.json({
        success: true,
        message: 'Reminder deleted successfully',
      });
    } catch (error) {
      console.error('Delete reminder error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to delete reminder',
      });
    }
  },
};
