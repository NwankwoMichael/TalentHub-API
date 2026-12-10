import request from "supertest";
import { UserRole, UserStatus } from "@prisma/client";
import { createApp } from "../../src/app.js";
import { prisma } from "../../src/shared/config/prisma.js";
import { redis } from "../../src/shared/config/redis.js";
import { bullmqConnection } from "../../src/shared/config/bullmq";
import { notificationQueue } from "../../src/modules/notification/queues/notification.queue.js";
import { hashPassword } from "../../src/shared/utils/password.js";
import { generateJwtToken } from "../../src/shared/lib/jwt.js";

export const app = createApp();
export const api = request(app);

export async function resetDatabase(): Promise<void> {
  await prisma.$executeRawUnsafe(`
        TRUNCATE TABLE
          "Notification",
          "Application",
          "Bookmark",
          "Job",
          "Company",
          "Profile",
          "User"
        RESTART IDENTITY CASCADE;
        `);
}

export async function resetRedisAndQueues(): Promise<void> {
  await redis.flushdb();
  await bullmqConnection.flushdb();
  await notificationQueue.obliterate({ force: true });
}

export async function resetAll(): Promise<void> {
  await resetDatabase();
  await resetRedisAndQueues();
}

interface SeedUserOptions {
  email?: string;
  password?: string;
  role?: UserRole;
  status?: UserStatus;
}

export async function createTestUser(options: SeedUserOptions = {}) {
  const email =
    options.email ??
    `user_${Date.now()}_${Math.random().toString(36).slice(2)}@example.com`;
  const plainPassword = options.password ?? "StrongPass123!";
  const hashedPassword = await hashPassword(plainPassword);

  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      role: options.role ?? UserRole.CANDIDATE,
      status: options.status ?? UserStatus.ACTIVE,
    },
  });

  const token = generateJwtToken(user);

  return { user, token, plainPassword };
}

export async function waitForCondition(
  predicate: () => Promise<boolean>,
  timeoutMs = 3000,
  intervalMs = 50,
): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await predicate()) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
  throw new Error(`Condition not met with ${timeoutMs}ms`);
}
