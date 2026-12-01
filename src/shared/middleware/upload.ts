import type { Request, Response, NextFunction } from "express";
import multer from "multer";
import { BadRequestError } from "../errors/badRequestError.js";

const ALLOWED_RESUME_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024;

const storage = multer.memoryStorage();

const resumeUpload = multer({
  storage,
  limits: {
    fileSize: MAX_RESUME_SIZE_BYTES,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_RESUME_MIME_TYPES.includes(file.mimetype)) {
      return cb(
        new BadRequestError(
          "Invalid file type. Only PDF, DOC, and DOCX resumes are allowed",
        ),
      );
    }
    cb(null, true);
  },
});

export function uploadSingleResume(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const upload = resumeUpload.single("resume");

  upload(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return next(new BadRequestError("Resume file size cannot exceed 5MB"));
      }
      return next(new BadRequestError(`Upload error: ${err.message}`));
    }
    if (err) {
      return next(err);
    }
    next();
  });
}
