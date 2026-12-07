import { Router } from "express";
import { authRouter } from "../../modules/auth/routes/authRoutes.js";
import { companyRouter } from "../../modules/company/routes/company.routes.js";
import { jobRouter } from "../../modules/job/routes/job.routes.js";
import { applicationRouter } from "../../modules/application/routes/application.routes.js";
import { profileRouter } from "../../modules/profile/routes/profile.routes.js";
import { bookmarkRouter } from "../../modules/bookmark/routes/bookmark.routes.js";
import { notificationRouter } from "../../modules/notification/routes/notification.routes.js";
import { authLimiter, globalLimiter } from "../middleware/rateLimiter.js";

const talentHubAPIRouter = Router();

talentHubAPIRouter.use(globalLimiter);

talentHubAPIRouter.use("/auth", authLimiter, authRouter);
talentHubAPIRouter.use("/companies", companyRouter);
talentHubAPIRouter.use("/jobs", jobRouter);
talentHubAPIRouter.use("/applications", applicationRouter);
talentHubAPIRouter.use("/profile", profileRouter);
talentHubAPIRouter.use("/bookmarks", bookmarkRouter);
talentHubAPIRouter.use("/notifications", notificationRouter);

export { talentHubAPIRouter };
