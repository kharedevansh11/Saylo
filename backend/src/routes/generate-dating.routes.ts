import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middleware/auth.middleware';
import { rateLimitMiddleware } from '../middleware/rateLimit.middleware';
import { validateBody } from '../middleware/validation.middleware';
import { generateDatingReplies, DatingPlatform, DatingVibe, RiskLevel } from '../services/ai.service';
import { incrementUsage } from '../services/usage.service';
import { saveConversation } from '../services/history.service';
import logger from '../utils/logger';

const router = Router();

const generateDatingSchema = z.object({
  message: z.string().min(1).max(1000),
  platform: z.enum(['hinge', 'bumble', 'tinder', 'other']).default('other'),
  vibe: z.enum(['playful', 'flirty', 'confident', 'mysterious']),
  riskLevel: z.enum(['low', 'medium', 'high']).optional().default('medium'),
});

// POST /api/v1/generate/dating
router.post(
  '/dating',
  authMiddleware,
  rateLimitMiddleware,
  validateBody(generateDatingSchema),
  async (req, res, next) => {
    try {
      const { message, platform, vibe, riskLevel } = req.body;
      const { deviceId, userId } = req.auth!;

      logger.info('Dating generation request', {
        deviceId,
        userId,
        platform,
        vibe,
        riskLevel,
        messageLength: message.length,
      });

      // Generate AI replies with dating-specific prompt
      const replies = await generateDatingReplies(
        message,
        platform as DatingPlatform,
        vibe as DatingVibe,
        (riskLevel as RiskLevel) || 'medium'
      );

      // Add IDs to replies
      const repliesWithIds = replies.map((reply, index) => ({
        id: `${Date.now()}-${index}`,
        ...reply,
      }));

      // Save conversation (using 'dating' as context)
      const conversation = await saveConversation({
        deviceId,
        userId,
        inputMessage: message,
        context: 'dating',
        intent: vibe, // Use vibe as intent for storage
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

      logger.info('Dating generation successful', {
        conversationId: conversation.id,
        repliesCount: repliesWithIds.length,
      });

      res.json({
        replies: repliesWithIds,
        usageRemaining,
        conversationId: conversation.id,
      });
    } catch (error) {
      logger.error('Dating generation error:', error);
      next(error);
    }
  }
);

export default router;
