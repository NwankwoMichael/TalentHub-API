import {
  findNotificationByIdDB,
  findUserNotificationsDB,
  markAllNotificationsAsReadDB,
  markNotificationAsReadDB,
  deleteNotificationDB,
} from "../respositories/notification.repository.js";
import { ForbiddenError } from "../../../shared/errors/forbiddenError.js";
import { NotFoundError } from "../../../shared/errors/notfoundError.js";
import type { ListNotificationsQuery } from "../dto/notification.dto.js";

export class NotificationServices {
  async #verifyNotificationOwnerShip(notificationId: string, userId: string) {
    const notification = await findNotificationByIdDB(notificationId);

    if (!notification) {
      throw new NotFoundError("Notification not found");
    }

    if (notification.userId !== userId) {
      throw new ForbiddenError("Access denied");
    }

    return notification;
  }

  async getMyNotificationsService(
    userId: string,
    query: ListNotificationsQuery,
  ) {
    const { notifications, total, unreadCount } = await findUserNotificationsDB(
      userId,
      query,
    );

    return {
      notifications,
      unreadCount,
      pagination: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  async markAsReadService(notificationId: string, userId: string) {
    const notification = await this.#verifyNotificationOwnerShip(
      notificationId,
      userId,
    );

    if (notification.isRead) {
      return notification;
    }

    return await markNotificationAsReadDB(notificationId);
  }

  async markAllAsReadService(userId: string) {
    return await markAllNotificationsAsReadDB(userId);
  }

  async deleteNotificationService(notificationId: string, userId: string) {
    await this.#verifyNotificationOwnerShip(notificationId, userId);
    await deleteNotificationDB(notificationId);
  }
}

export const notificationServices = new NotificationServices();
