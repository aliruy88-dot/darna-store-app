import type { NextFunction, Request, Response } from 'express';
import type { Role } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../errors/app-error';
import { verifyAccessToken } from '../lib/jwt';

function extractBearerToken(req: Request): string | null {
  const authorization = req.header('authorization');
  if (!authorization) return null;

  const [scheme, token] = authorization.split(' ');
  if (!scheme || !token || scheme.toLowerCase() !== 'bearer') return null;
  return token.trim();
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    next(new AppError(401, 'AUTH_REQUIRED', 'Authentication is required'));
    return;
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    next(new AppError(401, 'INVALID_TOKEN', 'Access token is invalid or expired'));
    return;
  }

  void prisma.user
    .findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true, isActive: true },
    })
    .then((user) => {
      if (!user || !user.isActive) {
        next(new AppError(401, 'ACCOUNT_UNAVAILABLE', 'The account is inactive or no longer exists'));
        return;
      }

      req.user = {
        id: user.id,
        email: user.email,
        role: user.role,
      };
      next();
    })
    .catch(next);
}

export function requireRoles(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'AUTH_REQUIRED', 'Authentication is required'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new AppError(403, 'FORBIDDEN', 'You do not have permission to perform this action'));
      return;
    }
    next();
  };
}
