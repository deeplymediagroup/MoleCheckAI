// Subscription controller

import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../types';

const prisma = new PrismaClient();

export const subscriptionController = {
  /**
   * POST /subscription/upgrade
   * Mock endpoint to upgrade user to Premium
   *
   * In production, this should:
   * - Integrate with payment processor (Stripe, Apple IAP, Google Play Billing)
   * - Verify payment receipt
   * - Handle subscription lifecycle (renewal, cancellation, etc.)
   * - Send confirmation emails
   * - Handle webhook events
   */
  async upgrade(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      const { plan } = req.body; // 'monthly' or 'yearly'

      console.log(`[SUBSCRIPTION STUB] Upgrading user ${req.user.id} to Premium (${plan || 'default'})`);
      console.log('[SUBSCRIPTION STUB] In production, verify payment before upgrading');

      /*
      PRODUCTION IMPLEMENTATION EXAMPLE (Stripe):

      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

      // Create a subscription
      const subscription = await stripe.subscriptions.create({
        customer: user.stripeCustomerId,
        items: [{ price: plan === 'yearly' ? YEARLY_PRICE_ID : MONTHLY_PRICE_ID }],
      });

      // Verify payment succeeded
      if (subscription.status !== 'active') {
        throw new Error('Payment failed');
      }

      // Update user
      await prisma.user.update({
        where: { id: req.user.id },
        data: {
          subscriptionStatus: 'PREMIUM',
          stripeSubscriptionId: subscription.id,
        },
      });
      */

      // Mock: just upgrade the user
      const user = await prisma.user.update({
        where: { id: req.user.id },
        data: {
          subscriptionStatus: 'PREMIUM',
        },
      });

      return res.json({
        success: true,
        data: {
          subscriptionStatus: user.subscriptionStatus,
          message: 'Successfully upgraded to Premium (mock)',
        },
      });
    } catch (error) {
      console.error('Upgrade error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to upgrade subscription',
      });
    }
  },

  /**
   * POST /subscription/cancel
   * Mock endpoint to cancel Premium subscription
   */
  async cancel(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      console.log(`[SUBSCRIPTION STUB] Cancelling Premium for user ${req.user.id}`);

      const user = await prisma.user.update({
        where: { id: req.user.id },
        data: {
          subscriptionStatus: 'FREE',
        },
      });

      return res.json({
        success: true,
        data: {
          subscriptionStatus: user.subscriptionStatus,
          message: 'Subscription cancelled (mock)',
        },
      });
    } catch (error) {
      console.error('Cancel error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to cancel subscription',
      });
    }
  },

  /**
   * GET /subscription/status
   * Get current subscription status
   */
  async getStatus(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
      }

      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        select: {
          subscriptionStatus: true,
          createdAt: true,
        },
      });

      return res.json({
        success: true,
        data: {
          subscriptionStatus: user?.subscriptionStatus || 'FREE',
          // In production, include: next billing date, plan type, etc.
        },
      });
    } catch (error) {
      console.error('Get status error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to get subscription status',
      });
    }
  },
};
