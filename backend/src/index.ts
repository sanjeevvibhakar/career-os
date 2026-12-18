import dotenv from 'dotenv';
import { loadEnvConfig } from './config/env.js';
import { createDbPool, initDb } from './db.js';
import { createApp } from './app.js';

async function bootstrap(): Promise<void> {
  dotenv.config();

  const env = loadEnvConfig();
  const dbPool = createDbPool(env.databaseUrl);

  await initDb(dbPool, env);

  const app = await createApp({ env, dbPool });

  app.listen(env.port, () => {
    console.log(`🚀 Career OS Production API running on port ${env.port} (${env.nodeEnv})`);
  });
}

bootstrap().catch((err) => {
  console.error('❌ Fatal error during server startup:', err);
  process.exit(1);
});
