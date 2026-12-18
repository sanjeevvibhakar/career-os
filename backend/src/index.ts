import dotenv from 'dotenv';
import { loadEnvConfig } from './config/env.js';
import { createDbPool, initDb } from './db.js';
import { createApp } from './app.js';

async function bootstrap(): Promise<void> {
  dotenv.config();

  const env = loadEnvConfig();
  const dbPool = createDbPool(env.databaseUrl, env.dbSslRejectUnauthorized);

  await initDb(dbPool, env);

  const app = await createApp({ env, dbPool });

  const server = app.listen(env.port, () => {
    console.log(`🚀 Career OS Production API running on port ${env.port} (${env.nodeEnv})`);
  });

  let shuttingDown = false;
  const shutdown = (signal: string) => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    console.log(`Received ${signal}, shutting down gracefully...`);

    server.close(async (closeErr) => {
      if (closeErr) {
        console.error('Error closing HTTP server during shutdown:', closeErr);
        process.exit(1);
      }

      try {
        await dbPool?.end();
        process.exit(0);
      } catch (poolErr) {
        console.error('Error closing PostgreSQL pool during shutdown:', poolErr);
        process.exit(1);
      }
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap().catch((err) => {
  console.error('❌ Fatal error during server startup:', err);
  process.exit(1);
});
