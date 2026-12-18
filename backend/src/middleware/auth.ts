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
 * Creates Express middleware that verifies a Bearer JWT and attaches `req.user`.
 */
export function createRequireAuth(jwtSecret: string) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const token = header.slice('Bearer '.length).trim();
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    try {
      const payload = jwt.verify(token, jwtSecret);
      if (
        !payload ||
        typeof payload !== 'object' ||
        typeof payload.userId !== 'number' ||
        !Number.isFinite(payload.userId) ||
        typeof payload.email !== 'string'
      ) {
        return res.status(401).json({ success: false, message: 'Invalid token payload' });
      }
      const role = typeof payload.role === 'string' && payload.role.length > 0 ? payload.role : 'OWNER';
      req.user = { userId: payload.userId, email: payload.email, role };
      return next();
    } catch {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
  };
}
