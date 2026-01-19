import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { getSubscriptionStatus, getUserTier } from '../services/subscription.service';
import { getRemainingUsage } from '../services/usage.service';
import { getConversationHistory } from '../services/history.service';
import { getNextResetDate } from '../utils/date';
import prisma from '../db/prisma';
import logger from '../utils/logger';

const router = Router();

// GET /api/v1/user/subscription
router.get('/subscription', authMiddleware, async (req, res, next) => {
  try {
    const { deviceId, userId } = req.auth!;

    logger.info('Fetching subscription status', { deviceId, userId });

    if (!userId) {
      return res.json({
        tier: 'free',
        status: 'none',
        usageRemaining: await getRemainingUsage(deviceId, 'free'),
        resetDate: getNextResetDate().toISOString(),
        provider: null,
      });
    }

    const subscription = await getSubscriptionStatus(userId);
    const tier = await getUserTier(userId);
    const usageRemaining = await getRemainingUsage(deviceId, tier);

    res.json({
      tier,
      status: subscription.status,
      usageRemaining,
      resetDate: getNextResetDate().toISOString(),
      provider: subscription.provider,
      currentPeriodEnd: subscription.currentPeriodEnd?.toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/user/history
router.get('/history', authMiddleware, async (req, res, next) => {
  try {
    const { deviceId } = req.auth!;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;

    logger.info('Fetching conversation history', { deviceId, limit });

    const history = await getConversationHistory(deviceId, limit);

    res.json({ conversations: history });
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/user/profile
router.get('/profile', authMiddleware, async (req, res, next) => {
  try {
    const { userId } = req.auth!;

    if (!userId) {
      return res.json({
        accountLinked: false,
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        provider: true,
        createdAt: true,
      },
    });

    res.json({
      accountLinked: true,
      user,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
