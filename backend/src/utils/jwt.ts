import jwt from 'jsonwebtoken';
import { config } from '../config/environment';

export interface DeviceTokenPayload {
  deviceId: string;
  userId?: string;
  type: 'device' | 'account';
}

export function generateToken(payload: DeviceTokenPayload, expiresIn: string = '24h'): string {
  return jwt.sign(payload, config.JWT_SECRET, { expiresIn });
}

export function verifyToken(token: string): DeviceTokenPayload {
  return jwt.verify(token, config.JWT_SECRET) as DeviceTokenPayload;
}
