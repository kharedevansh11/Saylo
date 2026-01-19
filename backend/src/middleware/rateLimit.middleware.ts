import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';
import { RateLimitError } from '../utils/errors';
import { getCurrentPeriod, getNextResetDate } from '../utils/date';
import { getUserTier, TIER_LIMITS } from '../services/subscription.service';
import { getRemainingUsage } from '../services/usage.service';
import getRedisClient from '../db/redis';
import logger from '../utils/logger';

export async function rateLimitMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.auth) {
      return next(new Error('Auth required before rate limit'));
    }

    const { deviceId, userId } = req.auth;
    const tier = userId ? await getUserTier(userId) : 'free';
    const limit = TIER_LIMITS[tier];

    // Try Redis first
    const redis = getRedisClient();
    if (redis) {
      const key = `usage:${deviceId}:${getCurrentPeriod()}`;
      const usage = await redis.get(key);
      const currentUsage = usage ? parseInt(usage, 10) : 0;

      if (currentUsage >= limit) {
        throw new RateLimitError(limit, getNextResetDate());
      }

      // Increment usage
      await redis.incr(key);
      await redis.expireat(key, Math.floor(getNextResetDate().getTime() / 1000));

      req.auth = {
        ...req.auth,
        usage: {
          current: currentUsage + 1,
          limit,
          remaining: limit - currentUsage - 1,
        },
      } as any;

      return next();
    }

    // Fallback to database
    logger.warn('Using database for rate limiting (Redis unavailable)');
    const remaining = await getRemainingUsage(deviceId, tier);

    if (remaining <= 0) {
      throw new RateLimitError(limit, getNextResetDate());
    }

    req.auth = {
      ...req.auth,
      usage: {
        current: limit - remaining,
        limit,
        remaining,
      },
    } as any;

    next();
  } catch (error) {
    next(error);
  }
}
