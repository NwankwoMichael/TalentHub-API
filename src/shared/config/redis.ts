import { Redis } from "ioredis";
import { env } from "./env.js";
import { logger } from "../lib/logger.js";

export const redis = new Redis(env.redisUrl, {
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
});

redis.on("connect", () => {
  logger.info("Connected to Redis");
});

redis.on("ready", () => {
  logger.info("Redis is ready");
});

redis.on("error", (err) => {
  logger.error({ err }, "Redis connection error");
});

redis.on("end", () => {
  logger.info("Redis connection closed");
});
