import { Router } from "express";
import { validateQueries } from "../../../shared/middleware/validate.js";
import { BookmarkQuerySchema } from "../dto/bookmark.dto.js";
import { protectRoute } from "../../../shared/middleware/protectRoute.js";
import { restrictTo } from "../../../shared/middleware/restrictTo.js";
import { getMyBookMarks } from "../controllers/bookmark.controllers.js";

const bookmarkRouter = Router();

bookmarkRouter.use(protectRoute);

bookmarkRouter.get(
  "/me",
  restrictTo("CANDIDATE"),
  validateQueries(BookmarkQuerySchema),
  getMyBookMarks,
);

export { bookmarkRouter };
