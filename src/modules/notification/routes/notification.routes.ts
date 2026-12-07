import { Router } from "express";
import { protectRoute } from "../../../shared/middleware/protectRoute.js";
import {
  validateParams,
  validateQueries,
} from "../../../shared/middleware/validate.js";
import {
  ListNotificationsQuerySchema,
  NotificationIdParamSchema,
} from "../dto/notification.dto.js";
import {
  getMyNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from "../controllers/notification.controller.js";

const notificationRouter = Router();

notificationRouter.use(protectRoute);

notificationRouter.get(
  "/me",
  validateQueries(ListNotificationsQuerySchema),
  getMyNotification,
);

notificationRouter.patch("/read-all", markAllAsRead);

notificationRouter.patch(
  "/:id/read",
  validateParams(NotificationIdParamSchema),
  markAsRead,
);

notificationRouter.delete(
  "/:id",
  validateParams(NotificationIdParamSchema),
  deleteNotification,
);

export { notificationRouter };
