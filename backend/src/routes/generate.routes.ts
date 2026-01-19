import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middleware/auth.middleware';
import { rateLimitMiddleware } from '../middleware/rateLimit.middleware';
import { validateBody } from '../middleware/validation.middleware';
import { generateReplies, Context, Intent, ToneLevel } from '../services/ai.service';
import { incrementUsage } from '../services/usage.service';
import { saveConversation } from '../services/history.service';
import logger from '../utils/logger';

const router = Router();

const generateSchema = z.object({
  message: z.string().min(1).max(1000),
  context: z.enum(['dating', 'relationship_conflict']),
  intent: z.enum(['calm', 'flirty', 'assertive', 'apologetic']),
  toneLevel: z.enum(['safe', 'balanced', 'bold']).optional().default('balanced'),
});

// POST /api/v1/generate
router.post(
  '/',
  authMiddleware,
  rateLimitMiddleware,
  validateBody(generateSchema),
  async (req, res, next) => {
    try {
      const { message, context, intent, toneLevel } = req.body;
      const { deviceId, userId } = req.auth!;

      logger.info('Generation request', {
        deviceId,
        userId,
        context,
        intent,
        toneLevel,
        messageLength: message.length,
      });

      // Generate AI replies
      const replies = await generateReplies(
        message,
        context as Context,
        intent as Intent,
        (toneLevel as ToneLevel) || 'balanced'
      );

      // Add IDs to replies
      const repliesWithIds = replies.map((reply, index) => ({
        id: `${Date.now()}-${index}`,
        ...reply,
      }));

      // Save conversation
      const conversation = await saveConversation({
        deviceId,
        userId,
        inputMessage: message,
        context: context as Context,
        intent: intent as Intent,
        replies: repliesWithIds,
      });

      // Increment usage (database fallback)
      let usageRemaining: number;
      try {
        usageRemaining = await incrementUsage(deviceId);
      } catch (error) {
        logger.error('Failed to increment usage in database', error);
        usageRemaining = 0;
      }

      logger.info('Generation successful', {
        conversationId: conversation.id,
        repliesCount: repliesWithIds.length,
      });

      res.json({
        replies: repliesWithIds,
        usageRemaining,
        conversationId: conversation.id,
      });
    } catch (error) {
      logger.error('Generation error:', error);
      next(error);
    }
  }
);

export default router;
