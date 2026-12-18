import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import type { Pool } from 'pg';
import type { EnvConfig } from './config/env.js';
import { createRequireAuth } from './middleware/auth.js';
import { createAuthRateLimiter } from './middleware/rateLimit.js';
import { createAuthRouter } from './routes/auth.js';

export interface CreateAppOptions {
  env: EnvConfig;
  dbPool: Pool | null;
}

/**
 * Constructs and configures the Express application with security middleware,
 * strict CORS allowlisting, JWT auth routes, and protected sync placeholders.
 */
export async function createApp({ env, dbPool }: CreateAppOptions): Promise<Express> {
  const app = express();
  const allowedOrigins = new Set(env.corsOrigins);

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(express.json({ limit: '2mb' }));

  app.get(['/', '/health'], (_req: Request, res: Response) => {
    res.json({
      status: 'UP',
      service: 'Career OS Production API',
      runtime: 'Node.js 20+ & TypeScript',
      timestamp: new Date().toISOString(),
    });
  });

  const requireAuth = createRequireAuth(env.jwtSecret);
  const authRateLimiter = createAuthRateLimiter();

  app.use(
    '/api/auth',
    await createAuthRouter({
      env,
      dbPool,
      requireAuth,
      authRateLimiter,
    })
  );

  app.use('/api/sync', requireAuth, (_req: Request, res: Response) => {
    res.status(501).json({ success: false, message: 'Sync endpoints not yet enabled' });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const syntaxErr = err as { type?: string; status?: number };
    if (syntaxErr?.type === 'entity.parse.failed' || syntaxErr?.status === 400) {
      res.status(400).json({ success: false, message: 'Invalid JSON request body' });
      return;
    }

    if (env.nodeEnv !== 'test') {
      console.error('Unhandled request error:', err);
    }
    res.status(500).json({ success: false, message: 'Internal server error' });
  });

  return app;
}
