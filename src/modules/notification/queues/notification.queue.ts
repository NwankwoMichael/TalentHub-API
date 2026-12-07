import { Queue } from "bullmq";
import { bullmqConnection } from "../../../shared/config/bullmq.js";
import { logger } from "../../../shared/lib/logger.js";
import type { NotificationJobPayload } from "../types/notification.types.js";

export const NOTIFICATION_QUEUE_NAME = "notifications";

export const notificationQueue = new Queue<NotificationJobPayload>(
  NOTIFICATION_QUEUE_NAME,
  {
    connection: bullmqConnection,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 2000, // 2s -> 4s -> 8s
      },
      removeOnComplete: 100, // Keep last 100 completed job for inspection
      removeOnFail: 500, // Kepp Last 500 failed jobs for debugging
    },
  },
);

export const enqueueNotification = async (
  payload: NotificationJobPayload,
): Promise<void> => {
  try {
    await notificationQueue.add(payload.type, {
      ...payload,
      channels: payload.channels ?? ["IN_APP", "EMAIL"],
    });
  } catch (err) {
    logger.error(
      {
        err,
        userId: payload.userId,
        type: payload.type,
      },
      "Failed to enqueue notification job",
    );
  }
};
