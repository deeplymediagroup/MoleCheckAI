// Authentication controller

import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authUtils } from '../utils/auth';
import { AuthRequest } from '../types';

const prisma = new PrismaClient();

export const authController = {
  /**
   * POST /auth/register
   * Register a new user
   */
  async register(req: Request, res: Response) {
    try {
      const { email, password, name, birthYear, isCaregiver } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Email and password are required',
        });
      }

      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          error: 'Password must be at least 8 characters',
        });
      }

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: 'User with this email already exists',
        });
      }

      // Hash password
      const passwordHash = await authUtils.hashPassword(password);

      // Create user
      const user = await prisma.user.create({
        data: {
          email: email.toLowerCase(),
          passwordHash,
          name,
          birthYear: birthYear ? parseInt(birthYear) : null,
          isCaregiver: isCaregiver || false,
          subscriptionStatus: 'FREE',
        },
      });

      // Create default "Me" profile
      const profile = await prisma.profile.create({
        data: {
          userId: user.id,
          label: 'Me',
          relation: 'SELF',
        },
      });

      // Generate JWT token
      const token = authUtils.generateToken({
        id: user.id,
        email: user.email,
        subscriptionStatus: user.subscriptionStatus,
      });

      return res.status(201).json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            subscriptionStatus: user.subscriptionStatus,
          },
          profile: {
            id: profile.id,
            label: profile.label,
            relation: profile.relation,
          },
          token,
        },
      });
    } catch (error) {
      console.error('Registration error:', error);
      return res.status(500).json({
        success: false,
        error: 'Registration failed',
      });
    }
  },

  /**
   * POST /auth/login
   * Login user
   */
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Email and password are required',
        });
      }

      // Find user
      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
        include: {
          profiles: true,
        },
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'Invalid email or password',
        });
      }

      // Verify password
      const isValid = await authUtils.comparePassword(password, user.passwordHash);

      if (!isValid) {
        return res.status(401).json({
          success: false,
          error: 'Invalid email or password',
        });
      }

      // Generate JWT token
      const token = authUtils.generateToken({
        id: user.id,
        email: user.email,
        subscriptionStatus: user.subscriptionStatus,
      });

      return res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            subscriptionStatus: user.subscriptionStatus,
            isCaregiver: user.isCaregiver,
          },
          profiles: user.profiles,
          token,
        },
      });
    } catch (error) {
      console.error('Login error:', error);
      return res.status(500).json({
        success: false,
        error: 'Login failed',
      });
    }
  },

  /**
   * GET /me
   * Get current user profile
   */
  async me(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        include: {
          profiles: {
            include: {
              lesions: {
                include: {
                  photos: {
                    orderBy: {
                      takenAt: 'desc',
                    },
                    take: 1,
                  },
                },
              },
            },
          },
        },
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found',
        });
      }

      return res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            birthYear: user.birthYear,
            isCaregiver: user.isCaregiver,
            subscriptionStatus: user.subscriptionStatus,
            createdAt: user.createdAt,
          },
          profiles: user.profiles,
        },
      });
    } catch (error) {
      console.error('Get user error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to get user data',
      });
    }
  },
};
