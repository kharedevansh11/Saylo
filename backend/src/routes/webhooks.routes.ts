import { Router } from 'express';
import Stripe from 'stripe';
import { config } from '../config/environment';
import { createOrUpdateSubscription, cancelSubscription } from '../services/subscription.service';
import logger from '../utils/logger';

const router = Router();
const stripe = new Stripe(config.STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia',
});

// POST /api/v1/webhooks/revenuecat
router.post('/revenuecat', async (req, res, next) => {
  try {
    const event = req.body;

    logger.info('RevenueCat webhook received', { type: event.event?.type });

    const eventData = event.event;
    if (!eventData) {
      return res.status(400).json({ error: 'Invalid event data' });
    }

    const userId = eventData.app_user_id;
    const productId = eventData.product_id;
    const externalId = eventData.id || eventData.original_transaction_id;

    // Map product ID to tier
    let tier: 'free' | 'premium' | 'unlimited' = 'free';
    if (productId?.includes('premium')) {
      tier = 'premium';
    } else if (productId?.includes('unlimited')) {
      tier = 'unlimited';
    }

    switch (eventData.type) {
      case 'INITIAL_PURCHASE':
      case 'RENEWAL':
      case 'PRODUCT_CHANGE':
        await createOrUpdateSubscription({
          userId,
          tier,
          status: 'active',
          provider: 'revenuecat',
          externalId,
          currentPeriodStart: new Date(eventData.purchased_at_ms || Date.now()),
          currentPeriodEnd: new Date(eventData.expiration_at_ms || Date.now() + 30 * 24 * 60 * 60 * 1000),
        });
        logger.info('Subscription activated via RevenueCat', { userId, tier });
        break;

      case 'CANCELLATION':
        await cancelSubscription(userId, true);
        logger.info('Subscription cancelled via RevenueCat', { userId });
        break;

      case 'EXPIRATION':
        await createOrUpdateSubscription({
          userId,
          tier,
          status: 'expired',
          provider: 'revenuecat',
          externalId,
          currentPeriodStart: new Date(eventData.purchased_at_ms || Date.now()),
          currentPeriodEnd: new Date(eventData.expiration_at_ms || Date.now()),
        });
        logger.info('Subscription expired via RevenueCat', { userId });
        break;

      default:
        logger.warn('Unhandled RevenueCat event type', { type: eventData.type });
    }

    res.json({ received: true });
  } catch (error) {
    logger.error('RevenueCat webhook error:', error);
    next(error);
  }
});

// POST /api/v1/webhooks/stripe
router.post('/stripe', async (req, res, next) => {
  try {
    const sig = req.headers['stripe-signature'] as string;

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        config.STRIPE_WEBHOOK_SECRET
      );
    } catch (err: any) {
      logger.error('Stripe webhook signature verification failed', err);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    logger.info('Stripe webhook received', { type: event.type });

    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = subscription.metadata.userId;

        if (!userId) {
          logger.error('Missing userId in Stripe subscription metadata');
          return res.status(400).json({ error: 'Missing userId' });
        }

        // Determine tier from price ID
        const priceId = subscription.items.data[0]?.price.id;
        let tier: 'free' | 'premium' | 'unlimited' = 'premium';
        
        if (priceId?.includes('unlimited')) {
          tier = 'unlimited';
        }

        await createOrUpdateSubscription({
          userId,
          tier,
          status: subscription.status === 'active' ? 'active' : 'expired',
          provider: 'stripe',
          externalId: subscription.id,
          currentPeriodStart: new Date(subscription.current_period_start * 1000),
          currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        });

        logger.info('Subscription updated via Stripe', { userId, tier });
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = subscription.metadata.userId;

        if (userId) {
          await cancelSubscription(userId, false);
          logger.info('Subscription deleted via Stripe', { userId });
        }
        break;
      }

      default:
        logger.warn('Unhandled Stripe event type', { type: event.type });
    }

    res.json({ received: true });
  } catch (error) {
    logger.error('Stripe webhook error:', error);
    next(error);
  }
});

export default router;
