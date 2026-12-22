import { createApp } from './app';

const { app, config, store, rateLimitStore, logger } = createApp();

const server = app.listen(config.PORT, () => {
  logger.info('Saarthi CodePilot Backend API listening', {
    port: config.PORT,
    env: config.NODE_ENV,
    storage: store.mode,
    rateLimiter: rateLimitStore.mode,
  });
});

async function shutdown(signal: string): Promise<void> {
  logger.info(`Received ${signal}; shutting down gracefully`);
  server.close(async () => {
    await rateLimitStore.close();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
