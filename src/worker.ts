import { prisma } from "./shared/config/prisma.js";
import { redis } from "./shared/config/redis.js";
import { bullmqConnection } from "./shared/config/bullmq.js";
import { logger } from "./shared/lib/logger.js";
import {
  startNotificationWorker,
  stopNotificationWorker,
} from "./modules/notification/workers/notification.worker.js";

startNotificationWorker();
logger.info("Standalone BullMQ notification worker process running");

let isShuttingDown = false;

const gracefulShutdown = async (signal: string) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.info({ signal }, "Shutting down worker gracefully...");

  try {
    await stopNotificationWorker();
    await prisma.$disconnect();
    await Promise.allSettled([redis.quit(), bullmqConnection.quit()]);
    logger.info("Worker connection closed cleanly");
    process.exit(0);
  } catch (err) {
    logger.error({ err }, "Error during worker shutdown");
    process.exit(1);
  }
};

process.on("SIGINT", () => void gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => void gracefulShutdown("SIGTERM"));
