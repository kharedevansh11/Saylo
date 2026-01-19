import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { AuthenticationError } from '../utils/errors';
import prisma from '../db/prisma';
import logger from '../utils/logger';

export interface AuthRequest extends Request {
  auth?: {
    deviceId: string;
    userId?: string;
    type: 'device' | 'account';
  };
}

export async function authMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('Missing or invalid authorization header');
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);

    // Verify device exists
    const device = await prisma.device.findUnique({
      where: { deviceId: payload.deviceId },
      include: { user: true },
    });

    if (!device) {
      throw new AuthenticationError('Device not found');
    }

    // Update last seen
    await prisma.device.update({
      where: { id: device.id },
      data: { lastSeenAt: new Date() },
    });

    req.auth = {
      deviceId: payload.deviceId,
      userId: device.userId || undefined,
      type: payload.type,
    };

    next();
  } catch (error) {
    if (error instanceof AuthenticationError) {
      next(error);
    } else {
      logger.error('Auth middleware error:', error);
      next(new AuthenticationError('Invalid token'));
    }
  }
}
