import { Redis } from "ioredis";
import { env } from "../config/env.js";
import { logger } from "../lib/logger.js";

export const bullmqConnection = new Redis(env.redisUrl, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

bullmqConnection.on("connect", () => {
  logger.info("BullMq Redis connection established");
});

bullmqConnection.on("error", (err) => {
  logger.error({ err }, "BullMQ Redis connection error");
});
