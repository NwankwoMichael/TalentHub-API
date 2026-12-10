import "../../src/shared/lib/zod-openapi.js";
import { afterAll } from "vitest";
import { prisma } from "../../src/shared/config/prisma.js";
import { redis } from "../../src/shared/config/redis.js";
import { bullmqConnection } from "../../src/shared/config/bullmq.js";
import { stopNotificationWorker } from "../../src/modules/notification/workers/notification.worker.js";

afterAll(async () => {
  await stopNotificationWorker();
  await prisma.$disconnect();
  await redis.quit();
  await bullmqConnection.quit();
});
