'use strict';
const { env, assertEnv } = require('./config/env');
const { connectDatabase } = require('./config/database');
const { createApp } = require('./app');

async function start() {
  assertEnv();
  await connectDatabase(env.mongoUri);
  const app = createApp();
  const server = app.listen(env.port, () => console.log(`[server] listening on port ${env.port} (${env.nodeEnv})`));

  const shutdown = (signal) => {
    console.log(`[server] ${signal} received, shutting down`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

process.on('unhandledRejection', (reason) => console.error('[server] Unhandled rejection:', reason));

start().catch((err) => {
  console.error('[server] Failed to start:', err.message);
  process.exit(1);
});
