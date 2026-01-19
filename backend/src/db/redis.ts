import Redis from 'ioredis';
import { config } from '../config/environment';
import logger from '../utils/logger';

let redis: Redis | null = null;

export function getRedisClient(): Redis | null {
  if (!config.REDIS_URL) {
    logger.warn('Redis URL not configured, rate limiting will fall back to database');
    return null;
  }

  if (!redis) {
    redis = new Redis(config.REDIS_URL, {
      maxRetriesPerRequest: 3,
      retryStrategy: (times) => {
        if (times > 3) {
          logger.error('Redis connection failed after 3 retries');
          return null;
        }
        return Math.min(times * 100, 3000);
      },
    });

    redis.on('error', (err) => {
      logger.error('Redis error:', err);
    });

    redis.on('connect', () => {
      logger.info('Redis connected successfully');
    });
  }

  return redis;
}

export default getRedisClient;
