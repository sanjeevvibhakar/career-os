import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthUser {
  userId: number;
  email: string;
  role: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

/**
 * Creates Express middleware that verifies an HS256 Bearer JWT and attaches `req.user`.
 */
export function createRequireAuth(jwtSecret: string) {
  if (!jwtSecret || !jwtSecret.trim()) {
    throw new Error('jwtSecret must be a non-empty string');
  }

  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const header = req.headers.authorization;
    const match = header?.match(/^Bearer\s+(.+)$/i);
    const token = match?.[1]?.trim();

    if (!token) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    try {
      const payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
      if (
        !payload ||
        typeof payload !== 'object' ||
        typeof payload.userId !== 'number' ||
        !Number.isInteger(payload.userId) ||
        payload.userId <= 0 ||
        typeof payload.email !== 'string' ||
        payload.email.trim().length === 0 ||
        typeof payload.role !== 'string' ||
        payload.role.trim().length === 0
      ) {
        res.status(401).json({ success: false, message: 'Invalid token payload' });
        return;
      }

      req.user = {
        userId: payload.userId,
        email: payload.email,
        role: payload.role,
      };
      next();
    } catch {
      res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
  };
}
