import { z } from "zod";
import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { NotificationType } from "@prisma/client";
import {
  ErrorResponseSchema,
  PaginationMetaSchema,
} from "../../../shared/docs/common.schemas.js";
import {
  ListNotificationsQuerySchema,
  NotificationIdParamSchema,
} from "../dto/notification.dto.js";
import { notificationQueue } from "../queues/notification.queue.js";

export const NotificationResponseSchema = z.object({
  id: z.uuid().openapi({ example: "b2c3d4e5-f6a7-8901-bcde-f12345678901" }),
  userId: z.uuid().openapi({ example: "550e8400-e29b-41d4-a716-446655440000" }),
  type: z
    .enum(NotificationType)
    .openapi({ example: NotificationType.APPLICATION_SUBMITTED }),
  title: z
    .string()
    .openapi({ example: "New application for Senior Backend Engineer" }),
  message: z.string().openapi({
    example:
      "A candidate has submitted an application for Senior Backend Engineer at Paystack.",
  }),
  metadata: z
    .record(z.string(), z.unknown())
    .nullable()
    .openapi("NotificationResponse"),
});

export const registerNotificationDocs = (registry: OpenAPIRegistry): void => {
  registry.register("NotificationResponse", NotificationIdParamSchema);

  registry.registerPath({
    method: "get",
    path: "/notifications/me",
    tags: ["Notifications"],
    summary: "Get authenticated user's notifications & unread badge count",
    security: [{ bearerAuth: [] }],
    request: { query: ListNotificationsQuerySchema },
    responses: {
      200: {
        description: "Notifications retrieved",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              unreadCount: z.int().openapi({ example: 3 }),
              meta: PaginationMetaSchema,
              data: z.object({
                notifications: z.array(NotificationResponseSchema),
              }),
            }),
          },
        },
      },
    },
  });

  registry.registerPath({
    method: "patch",
    path: "/notifications/read-all",
    tags: ["Notifications"],
    summary: "Mark all unread notifications as read",
    security: [{ bearerAuth: [] }],
    responses: {
      200: {
        description: "All notifications marked as read",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              message: z
                .string()
                .openapi({ example: "All notifications marked as read" }),
            }),
          },
        },
      },
    },
  });

  registry.registerPath({
    method: "patch",
    path: "/notifications/{id}/read",
    tags: ["Notifications"],
    summary: "Mark a single notification as read",
    security: [{ bearerAuth: [] }],
    request: { params: NotificationIdParamSchema },
    responses: {
      200: {
        description: "Notification marked as read",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ notification: NotificationResponseSchema }),
            }),
          },
        },
      },
      403: {
        description: "Forbidden",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      404: {
        description: "Notification not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "delete",
    path: "/notifications/{id}",
    tags: ["Notifications"],
    summary: "Delete a notification",
    security: [{ bearerAuth: [] }],
    request: { params: NotificationIdParamSchema },
    responses: {
      200: {
        description: "Notification deleted",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              message: z
                .string()
                .openapi({ example: "Notification deleted successfully" }),
            }),
          },
        },
      },
      403: {
        description: "Forbidden",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      404: {
        description: "Notification not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });
};
