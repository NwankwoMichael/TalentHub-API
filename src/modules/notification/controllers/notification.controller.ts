import type { Request, Response, NextFunction } from "express";
import { notificationServices } from "../services/notifications.services.js";
import { catchAsync } from "../../../shared/utils/catchAsync.js";
import type {
  ListNotificationsQuery,
  NotificationIdParam,
} from "../dto/notification.dto.js";

export const getMyNotification = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id: userId } = req.currentUser!;
    const query = res.locals.query as ListNotificationsQuery;

    const notifications = await notificationServices.getMyNotificationsService(
      userId,
      query,
    );

    res.status(200).json({
      status: "success",
      data: {
        ...notifications,
      },
    });
  },
);

export const markAsRead = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id: notificationId } = req.params as NotificationIdParam;
    const { id: userId } = req.currentUser!;

    const notification = await notificationServices.markAsReadService(
      notificationId,
      userId,
    );

    res.status(200).json({
      status: "success",
      data: { notification },
    });
  },
);

export const markAllAsRead = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id: userId } = req.currentUser!;

    const result = await notificationServices.markAllAsReadService(userId);

    res.status(200).json({
      status: "success",
      data: {
        updatedCount: result.count,
      },
    });
  },
);

export const deleteNotification = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id: notificationId } = req.params as NotificationIdParam;
    const { id: userId } = req.currentUser!;

    await notificationServices.deleteNotificationService(
      notificationId,
      userId,
    );

    res.status(200).json({
      status: "success",
      message: "Notification deleted successfully",
    });
  },
);
