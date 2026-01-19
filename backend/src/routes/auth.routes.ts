import { Router } from 'express';
import { z } from 'zod';
import prisma from '../db/prisma';
import { generateToken } from '../utils/jwt';
import { validateBody } from '../middleware/validation.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { ValidationError } from '../utils/errors';
import bcrypt from 'bcrypt';
import logger from '../utils/logger';

const router = Router();

// Device registration schema
const deviceRegisterSchema = z.object({
  deviceId: z.string().uuid(),
  platform: z.enum(['ios', 'android', 'web']),
});

// Account link schema
const accountLinkSchema = z.object({
  email: z.string().email().optional(),
  password: z.string().min(8).optional(),
  provider: z.enum(['google', 'apple']).optional(),
  providerId: z.string().optional(),
});

// POST /api/v1/auth/device/register
router.post(
  '/device/register',
  validateBody(deviceRegisterSchema),
  async (req, res, next) => {
    try {
      const { deviceId, platform } = req.body;

      logger.info('Device registration attempt', { deviceId, platform });

      // Check if device already exists
      let device = await prisma.device.findUnique({
        where: { deviceId },
        include: { user: { include: { subscription: true } } },
      });

      if (!device) {
        // Create new device
        device = await prisma.device.create({
          data: {
            deviceId,
            platform,
          },
          include: { user: { include: { subscription: true } } },
        });
        logger.info('New device created', { deviceId });
      } else {
        // Update last seen
        device = await prisma.device.update({
          where: { deviceId },
          data: { lastSeenAt: new Date() },
          include: { user: { include: { subscription: true } } },
        });
        logger.info('Existing device updated', { deviceId });
      }

      // Generate token
      const token = generateToken({
        deviceId: device.deviceId,
        userId: device.userId || undefined,
        type: device.userId ? 'account' : 'device',
      });

      // Determine tier
      const tier = device.user?.subscription?.status === 'active'
        ? device.user.subscription.tier
        : 'free';

      res.json({
        deviceToken: token,
        userId: device.userId,
        tier,
        accountLinked: !!device.userId,
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/v1/auth/account/link
router.post(
  '/account/link',
  authMiddleware,
  validateBody(accountLinkSchema),
  async (req, res, next) => {
    try {
      const { email, password, provider, providerId } = req.body;
      const deviceId = req.auth!.deviceId;

      logger.info('Account link attempt', { deviceId, email, provider });

      // Email/password auth
      if (email && password) {
        const passwordHash = await bcrypt.hash(password, 10);

        // Check if email already exists
        const existingUser = await prisma.user.findUnique({
          where: { email },
        });

        if (existingUser) {
          throw new ValidationError('Email already registered');
        }

        // Create user
        const user = await prisma.user.create({
          data: {
            email,
            passwordHash,
            provider: 'email',
          },
        });

        // Link device to user
        await prisma.device.update({
          where: { deviceId },
          data: { userId: user.id },
        });

        const accountToken = generateToken({
          deviceId,
          userId: user.id,
          type: 'account',
        }, '30d');

        logger.info('Account created and linked', { userId: user.id });

        return res.json({
          accountToken,
          userId: user.id,
          email: user.email,
        });
      }

      // Social auth (Google/Apple)
      if (provider && providerId) {
        // Check if provider account already exists
        let user = await prisma.user.findFirst({
          where: {
            provider,
            providerId,
          },
        });

        if (!user) {
          // Create new user
          user = await prisma.user.create({
            data: {
              provider,
              providerId,
            },
          });
          logger.info('Social account created', { userId: user.id, provider });
        }

        // Link device to user
        await prisma.device.update({
          where: { deviceId },
          data: { userId: user.id },
        });

        const accountToken = generateToken({
          deviceId,
          userId: user.id,
          type: 'account',
        }, '30d');

        logger.info('Social account linked', { userId: user.id });

        return res.json({
          accountToken,
          userId: user.id,
        });
      }

      throw new ValidationError('Either email/password or provider/providerId required');
    } catch (error) {
      next(error);
    }
  }
);

export default router;
