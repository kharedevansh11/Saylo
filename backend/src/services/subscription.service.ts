import prisma from '../db/prisma';
import { addDays } from '../utils/date';
import logger from '../utils/logger';

export type SubscriptionTier = 'free' | 'premium' | 'unlimited';
export type SubscriptionStatus = 'active' | 'cancelled' | 'expired';

export const TIER_LIMITS: Record<SubscriptionTier, number> = {
  free: 5,
  premium: 50,
  unlimited: 500,
};

export async function getUserTier(userId: string): Promise<SubscriptionTier> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { subscription: true },
  });

  if (!user) {
    return 'free';
  }

  // 1. Check for active subscription
  if (user.subscription?.status === 'active') {
    return user.subscription.tier as SubscriptionTier;
  }

  // 2. Check for grace period (3 days after expiry)
  if (user.subscription?.status === 'expired') {
    const gracePeriod = addDays(user.subscription.currentPeriodEnd, 3);
    if (new Date() < gracePeriod) {
      logger.info(`User ${userId} in grace period`);
      return user.subscription.tier as SubscriptionTier;
    }
  }

  // 3. Default to free
  return 'free';
}

export async function createOrUpdateSubscription(data: {
  userId: string;
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  provider: 'revenuecat' | 'stripe';
  externalId: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
}) {
  logger.info('Creating/updating subscription', { userId: data.userId, tier: data.tier });

  return await prisma.subscription.upsert({
    where: { userId: data.userId },
    update: {
      tier: data.tier,
      status: data.status,
      currentPeriodStart: data.currentPeriodStart,
      currentPeriodEnd: data.currentPeriodEnd,
      updatedAt: new Date(),
    },
    create: data,
  });
}

export async function cancelSubscription(userId: string, cancelAtPeriodEnd = true) {
  logger.info('Cancelling subscription', { userId, cancelAtPeriodEnd });

  return await prisma.subscription.update({
    where: { userId },
    data: {
      cancelAtPeriodEnd,
      status: cancelAtPeriodEnd ? 'active' : 'cancelled',
      updatedAt: new Date(),
    },
  });
}

export async function getSubscriptionStatus(userId: string) {
  const subscription = await prisma.subscription.findUnique({
    where: { userId },
  });

  if (!subscription) {
    return {
      tier: 'free' as SubscriptionTier,
      status: 'expired' as SubscriptionStatus,
      provider: null,
      currentPeriodEnd: null,
    };
  }

  return subscription;
}
