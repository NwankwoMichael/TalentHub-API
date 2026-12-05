import { Router } from "express";
import { protectRoute } from "../../../shared/middleware/protectRoute.js";
import { restrictTo } from "../../../shared/middleware/restrictTo.js";
import {
  validateBody,
  validateParams,
} from "../../../shared/middleware/validate.js";
import {
  CreateProfileSchema,
  ProfileUserParamSchema,
  UpdateProfileSchema,
} from "../dto/profile.dto.js";
import {
  createMyProfile,
  updateMyProfile,
  getMyProfile,
  getCandidateProfile,
  deleteMyProfile,
  uploadMyResume,
  deleteMyResume,
} from "../controllers/profile.controllers.js";
import { uploadSingleResume } from "../../../shared/middleware/upload.js";
import { uploadLimiter } from "../../../shared/middleware/rateLimiter.js";

const profileRouter = Router();

profileRouter.use(protectRoute);

profileRouter.post(
  "/me",
  restrictTo("CANDIDATE"),
  validateBody(CreateProfileSchema),
  createMyProfile,
);

profileRouter.get("/me", restrictTo("CANDIDATE"), getMyProfile);

profileRouter.patch(
  "/me",
  restrictTo("CANDIDATE"),
  validateBody(UpdateProfileSchema),
  updateMyProfile,
);

profileRouter.patch(
  "/me/resume",
  restrictTo("CANDIDATE"),
  uploadLimiter,
  uploadSingleResume,
  uploadMyResume,
);

profileRouter.delete("/me", restrictTo("CANDIDATE"), deleteMyProfile);

profileRouter.delete("/me/resume", restrictTo("CANDIDATE"), deleteMyResume);

profileRouter.get(
  "/:userId",
  restrictTo("EMPLOYER", "ADMIN"),
  validateParams(ProfileUserParamSchema),
  getCandidateProfile,
);

export { profileRouter };
