import prisma from '../db/prisma';
import { getPeriodStart, getPeriodEnd } from '../utils/date';
import { TIER_LIMITS, SubscriptionTier } from './subscription.service';
import logger from '../utils/logger';

export async function getOrCreateUsage(deviceId: string, tier: SubscriptionTier) {
  const periodStart = getPeriodStart();
  const periodEnd = getPeriodEnd();

  // First, get the actual Device record to get its database ID
  const device = await prisma.device.findUnique({
    where: { deviceId },
  });

  if (!device) {
    throw new Error('Device not found');
  }

  let usage = await prisma.usage.findFirst({
    where: {
      deviceId: device.id, // Use database ID, not client deviceId
      periodStart: {
        lte: new Date(),
      },
      periodEnd: {
        gte: new Date(),
      },
    },
  });

  if (!usage) {
    logger.info('Creating new usage record', { deviceId: device.id, tier });
    usage = await prisma.usage.create({
      data: {
        deviceId: device.id, // Use database ID
        tier,
        generationsUsed: 0,
        generationsLimit: TIER_LIMITS[tier],
        periodStart,
        periodEnd,
      },
    });
  }

  return usage;
}

export async function incrementUsage(deviceId: string): Promise<number> {
  const periodStart = getPeriodStart();
  const periodEnd = getPeriodEnd();

  // Get the actual Device record
  const device = await prisma.device.findUnique({
    where: { deviceId },
  });

  if (!device) {
    throw new Error('Device not found');
  }

  const usage = await prisma.usage.findFirst({
    where: {
      deviceId: device.id, // Use database ID
      periodStart: {
        lte: new Date(),
      },
      periodEnd: {
        gte: new Date(),
      },
    },
  });

  if (!usage) {
    throw new Error('Usage record not found');
  }

  const updated = await prisma.usage.update({
    where: { id: usage.id },
    data: {
      generationsUsed: {
        increment: 1,
      },
    },
  });

  logger.info('Incremented usage', {
    deviceId: device.id,
    used: updated.generationsUsed,
    limit: updated.generationsLimit,
  });

  return updated.generationsLimit - updated.generationsUsed;
}

export async function getRemainingUsage(deviceId: string, tier: SubscriptionTier): Promise<number> {
  const usage = await getOrCreateUsage(deviceId, tier); // deviceId is client UUID, but getOrCreateUsage handles lookup
  return Math.max(0, usage.generationsLimit - usage.generationsUsed);
}
