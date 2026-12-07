import "./shared/lib/zod-openapi.js";
import { createApp } from "./app.js";
import { prisma } from "./shared/config/prisma.js";
import { logger } from "./shared/lib/logger.js";
import { env } from "./shared/config/env.js";
import {
  startNotificationWorker,
  stopNotificationWorker,
} from "./modules/notification/workers/notification.worker.js";

const port = env.port;
const runServer = createApp();
startNotificationWorker();

const gracefulShutdown = async () => {
  logger.info(`\nStopping server and closing connections...`);
  await prisma.$disconnect();
  await stopNotificationWorker();
  process.exit(0);
};

runServer.listen(port, () => {
  logger.info(`Server is running on http://localhost:${port}`);
});

process.on("SIGINT", gracefulShutdown);
process.on("SIGTERM", gracefulShutdown);
