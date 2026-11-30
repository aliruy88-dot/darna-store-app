import jwt from 'jsonwebtoken';
import { config } from '../config';

export interface JwtPayload {
  sub: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN' | 'MODERATOR';
}

export function signAccessToken(payload: JwtPayload): string {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'],
    issuer: 'darna-store-api',
    audience: 'darna-store-client',
  });
}

export function verifyAccessToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, config.jwtSecret, {
    issuer: 'darna-store-api',
    audience: 'darna-store-client',
  });

  if (
    typeof decoded === 'string' ||
    typeof decoded.sub !== 'string' ||
    typeof decoded.email !== 'string' ||
    !['CUSTOMER', 'ADMIN', 'MODERATOR'].includes(decoded.role as string)
  ) {
    throw new Error('Invalid access token payload');
  }

  return decoded as JwtPayload;
}
