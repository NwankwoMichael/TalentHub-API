import type { Prisma } from "@prisma/client";
import { prisma } from "../../../shared/config/prisma.js";
import type { ListNotificationsQuery } from "../dto/notification.dto.js";
import type { NotificationData } from "../types/notification.types.js";

export async function findUserNotificationsDB(
  userId: string,
  query: ListNotificationsQuery,
): Promise<{
  notifications: NotificationData[];
  total: number;
  unreadCount: number;
}> {
  const skip = (query.page - 1) * query.limit;

  const where: Prisma.NotificationWhereInput = {
    userId,
    ...(query.unreadOnly === true && { isRead: false }),
  };

  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: query.limit,
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({
      where: { userId, isRead: false },
    }),
  ]);

  return { notifications, total, unreadCount };
}

export async function findNotificationByIdDB(
  id: string,
): Promise<NotificationData | null> {
  return await prisma.notification.findUnique({
    where: { id },
  });
}

export async function markNotificationAsReadDB(
  id: string,
): Promise<NotificationData> {
  return await prisma.notification.update({
    where: { id },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });
}

export async function markAllNotificationsAsReadDB(
  userId: string,
): Promise<{ count: number }> {
  return await prisma.notification.updateMany({
    where: {
      userId,
      isRead: false,
    },
    data: { isRead: true, readAt: new Date() },
  });
}

export async function deleteNotificationDB(id: string): Promise<void> {
  await prisma.notification.delete({
    where: { id },
  });
}
