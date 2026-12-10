import { z } from "zod";

export const NotificationIdParamSchema = z.object({
  id: z.uuid({ error: "Invalid notification ID format" }),
});

export const ListNotificationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  unreadOnly: z
    .enum(["true", "false"])
    .transform((val) => val === "true")
    .optional(),
});

export type ListNotificationsQuery = z.infer<
  typeof ListNotificationsQuerySchema
>;

export type NotificationIdParam = z.infer<typeof NotificationIdParamSchema>;
