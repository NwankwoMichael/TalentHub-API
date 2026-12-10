import { NotificationType, Prisma } from "@prisma/client";

export type NotificationChannel = "IN_APP" | "EMAIL";

export interface NotificationJobPayload {
  userId: string;
  recipientEmail?: string;
  type: NotificationType;
  title: string;
  message: string;
  metadata?: Record<string, unknown>;
  channels?: NotificationChannel[];
}

export interface NotificationData {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  metadata: Prisma.JsonValue | null;
  isRead: boolean;
  readAt: Date | null;
  createdAt: Date;
}

export interface PaginatedNotificationsResult {
  notifications: NotificationData[];
  unreadCount: number;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
