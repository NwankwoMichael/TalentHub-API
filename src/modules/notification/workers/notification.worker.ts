import { Worker, Job } from "bullmq";
import { bullmqConnection } from "../../../shared/config/bullmq.js";
import { logger } from "../../../shared/lib/logger.js";
import { NOTIFICATION_QUEUE_NAME } from "../queues/notification.queue.js";
import type { NotificationJobPayload } from "../types/notification.types.js";
import { dispatchInAppNotification } from "../channels/inApp.channel.js";
import { dispatchEmailNotification } from "../channels/email.channel.js";

let notificationWorker: Worker<NotificationJobPayload> | null = null;

const processNotificationJob = async (
  job: Job<NotificationJobPayload>,
): Promise<void> => {
  const payload = job.data;
  const channels = payload.channels ?? ["IN_APP", "EMAIL"];

  if (channels.includes("IN_APP")) {
    await dispatchInAppNotification(payload);
  }

  if (channels.includes("EMAIL")) {
    await dispatchEmailNotification(payload);
  }
};

export const startNotificationWorker = (): Worker<NotificationJobPayload> => {
  if (notificationWorker) {
    return notificationWorker;
  }

  notificationWorker = new Worker<NotificationJobPayload>(
    NOTIFICATION_QUEUE_NAME,
    processNotificationJob,
    {
      connection: bullmqConnection,
      concurrency: 5,
    },
  );

  notificationWorker.on("completed", (job) => {
    logger.info(
      { jobId: job.id, type: job.name, userId: job.data.userId },
      "Notification job completed",
    );
  });

  notificationWorker.on("failed", (job, err) => {
    logger.error(
      {
        jobId: job?.id,
        type: job?.name,
        attemptsMade: job?.attemptsMade,
        err,
      },
      "Notification job failed",
    );
  });

  logger.info("Notification worker started");

  return notificationWorker;
};

export const stopNotificationWorker = async (): Promise<void> => {
  if (notificationWorker) {
    await notificationWorker.close();
    notificationWorker = null;
    logger.info("Notification worker stopped");
  }
};
