import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase, dbState } from './config/db.js';
import { seedInitialData } from './services/seedService.js';
import { startCronJobs, startQueues, stopBackgroundJobs } from './jobs/backgroundJobs.js';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export async function startServer() {
  await connectDatabase();
  await seedInitialData();
  await startQueues();
  startCronJobs();
  const server = app.listen(env.port, () => {
    console.log(`CareerPilot AI API listening on http://localhost:${env.port} (${dbState.mode} storage)`);
  });
  const shutdown = async () => {
    server.close(async () => {
      await stopBackgroundJobs();
      process.exit(0);
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  startServer().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
