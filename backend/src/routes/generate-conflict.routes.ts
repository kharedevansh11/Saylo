import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middleware/auth.middleware';
import { rateLimitMiddleware } from '../middleware/rateLimit.middleware';
import { validateBody } from '../middleware/validation.middleware';
import { generateConflictReplies, ConflictOutcome, ToneStrength } from '../services/ai.service';
import { incrementUsage } from '../services/usage.service';
import { saveConversation } from '../services/history.service';
import logger from '../utils/logger';

const router = Router();

const generateConflictSchema = z.object({
  message: z.string().min(1).max(1000),
  outcome: z.enum(['calm', 'set_boundary', 'apologize', 'clarify']),
  toneStrength: z.enum(['soft', 'neutral', 'firm']).optional().default('neutral'),
});

// POST /api/v1/generate/conflict
router.post(
  '/conflict',
  authMiddleware,
  rateLimitMiddleware,
  validateBody(generateConflictSchema),
  async (req, res, next) => {
    try {
      const { message, outcome, toneStrength } = req.body;
      const { deviceId, userId } = req.auth!;

      logger.info('Conflict mediation request', {
        deviceId,
        userId,
        outcome,
        toneStrength,
        messageLength: message.length,
      });

      // Generate AI replies with conflict mediation prompt
      const replies = await generateConflictReplies(
        message,
        outcome as ConflictOutcome,
        (toneStrength as ToneStrength) || 'neutral'
      );

      // Add IDs to replies
      const repliesWithIds = replies.map((reply, index) => ({
        id: `${Date.now()}-${index}`,
        ...reply,
      }));

      // Save conversation (using 'relationship_conflict' as context)
      const conversation = await saveConversation({
        deviceId,
        userId,
        inputMessage: message,
        context: 'relationship_conflict',
        intent: outcome, // Use outcome as intent for storage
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

      logger.info('Conflict mediation successful', {
        conversationId: conversation.id,
        repliesCount: repliesWithIds.length,
      });

      res.json({
        replies: repliesWithIds,
        usageRemaining,
        conversationId: conversation.id,
      });
    } catch (error) {
      logger.error('Conflict mediation error:', error);
      next(error);
    }
  }
);

export default router;
