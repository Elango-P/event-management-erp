import app from './app';
import { env } from './config/env';
import { disconnectDatabase } from './config/database';

const server = app.listen(env.PORT, () => {
  console.log(`EventFlow ERP API listening on http://localhost:${env.PORT}${env.API_PREFIX}`);
  console.log(`Swagger OpenAPI Docs available at http://localhost:${env.PORT}/api/docs`);
});

async function shutdown(signal: string) {
  console.log(`${signal} received. Closing server gracefully...`);
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
