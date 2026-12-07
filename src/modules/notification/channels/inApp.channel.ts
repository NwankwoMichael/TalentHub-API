import { Prisma } from "@prisma/client";
import { prisma } from "../../../shared/config/prisma.js";
import { logger } from "../../../shared/lib/logger.js";
import type { NotificationJobPayload } from "../types/notification.types.js";

export const dispatchInAppNotification = async (
  payload: NotificationJobPayload,
): Promise<void> => {
  const notification = await prisma.notification.create({
    data: {
      userId: payload.userId,
      type: payload.type,
      title: payload.title,
      message: payload.message,
      ...(payload.metadata !== undefined && {
        metadata: payload.metadata as Prisma.InputJsonValue,
      }),
    },
  });

  logger.info(
    {
      notificaitonId: notification.id,
      userId: payload.userId,
      type: payload.type,
    },
    "In-app notification persisted",
  );
};
