import "./shared/lib/zod-openapi.js";
import { createApp } from "./app.js";
import { prisma } from "./shared/config/prisma.js";
import { redis } from "./shared/config/redis.js";
import { bullmqConnection } from "./shared/config/bullmq.js";
import { logger } from "./shared/lib/logger.js";
import { env } from "./shared/config/env.js";
import {
  startNotificationWorker,
  stopNotificationWorker,
} from "./modules/notification/workers/notification.worker.js";

const port = env.port;
const app = createApp();

const server = app.listen(port, () => {
  logger.info(`Server is running on http://localhost:${port}`);
});

let isShuttingDown = false;

const gracefulShutdown = async (signal: string) => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  logger.info({ signal }, "Shutting down server gracefully...");

  server.close(async () => {
    try {
      await prisma.$disconnect();
      await Promise.allSettled([redis.quit(), bullmqConnection.quit()]);
      logger.info(`All connections closed cleanly`);
      process.exit(0);
    } catch (err) {
      logger.error({ err }, "Error during graceful shutdown");
      process.exit(1);
    }
  });

  setTimeout(() => {
    logger.error("Forced shutdown after timeout");
    process.exit(1);
  }, 10000).unref();
};

process.on("SIGINT", () => void gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => void gracefulShutdown("SIGTERM"));
