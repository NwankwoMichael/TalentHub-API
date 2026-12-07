import { logger } from "../../../shared/lib/logger.js";
import type { NotificationJobPayload } from "../types/notification.types.js";

export const dispatchEmailNotification = async (
  payload: NotificationJobPayload,
): Promise<void> => {
  if (!payload.recipientEmail) {
    logger.debug(
      { userId: payload.userId, type: payload.type },
      "Skipping email channel: no recipientEmail provided",
    );
    return;
  }

  logger.info(
    {
      to: payload.recipientEmail,
      subkect: payload.title,
      type: payload.type,
    },
    "Email notification channel ready (stubbed)",
  );
};
