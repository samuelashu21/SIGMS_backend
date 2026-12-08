
import { createServer } from 'node:http';

import app from './app.js';
import { env } from './config/env.js';
import {
  initializeSocketServer,
  closeSocketServer
} from './config/socket.js';

const httpServer = createServer(app);

initializeSocketServer(httpServer);

httpServer.listen(env.PORT, () => {
  console.info(`SIGMS API listening on port ${env.PORT}`);
});

const shutdown = async (signal: string) => {
  console.info(`${signal} received. Shutting down SIGMS.`);

  await closeSocketServer();

  httpServer.close(() => {
    process.exit(0);
  });
};

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});
