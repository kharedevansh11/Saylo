import prisma from '../db/prisma';
import { Context, Intent } from './ai.service';
import logger from '../utils/logger';

export async function saveConversation(data: {
  deviceId: string;
  userId?: string;
  inputMessage: string;
  context: Context;
  intent: Intent;
  replies: any[];
}) {
  logger.info('Saving conversation', { deviceId: data.deviceId });

  return await prisma.conversation.create({
    data: {
      deviceId: data.deviceId,
      userId: data.userId || null,
      inputMessage: data.inputMessage,
      context: data.context,
      intent: data.intent,
      replies: data.replies,
    },
  });
}

export async function updateSelectedReply(conversationId: string, selectedReply: string) {
  return await prisma.conversation.update({
    where: { id: conversationId },
    data: { selectedReply },
  });
}

export async function getConversationHistory(deviceId: string, limit = 20) {
  return await prisma.conversation.findMany({
    where: { deviceId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}
