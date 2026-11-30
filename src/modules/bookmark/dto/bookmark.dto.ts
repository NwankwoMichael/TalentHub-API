import { z } from "zod";
import { JobLocation, JobStatus, JobType } from "@prisma/client";

export const BookmarkJobParamSchema = z.object({
  jobId: z.uuid({ error: "Invalid Job ID format" }),
});

export const BookmarkQuerySchema = z.object({
  status: z.enum(JobStatus, { error: "Invalid job status filter" }).optional(),
  location: z
    .enum(JobLocation, { error: "Invalid job location filter" })
    .optional(),
  workType: z.enum(JobType, { error: "Invalid work type filter" }).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type BookmarkJobParam = z.infer<typeof BookmarkJobParamSchema>;
export type BookmarkQuery = z.infer<typeof BookmarkQuerySchema>;
