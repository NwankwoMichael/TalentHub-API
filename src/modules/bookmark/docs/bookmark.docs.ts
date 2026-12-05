import { z } from "zod";
import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import {
  ErrorResponseSchema,
  PaginationMetaSchema,
} from "../../../shared/docs/common.schemas.js";
import {
  BookmarkJobParamSchema,
  BookmarkQuerySchema,
} from "../dto/bookmark.dto.js";
import { JobResponseSchema } from "../../job/docs/job.docs.js";

export const BookmarkResponseSchema = z
  .object({
    id: z.uuid().openapi({ example: "f1a2b3c4-d5e6-7890-1234-567890abcdef" }),
    userId: z
      .uuid()
      .openapi({ example: "550e8400-e29b-41d4-a716-446655440000" }),
    jobId: z
      .uuid()
      .openapi({ example: "c7d8e9f0-1234-5678-9abc-def012345678" }),
    createdAt: z.iso
      .datetime()
      .openapi({ example: "2026-12-03T11:30:00.000Z" }),
    job: JobResponseSchema.optional(),
  })
  .openapi("BookmarkResponse");

export const registerBookmarkDocs = (registry: OpenAPIRegistry): void => {
  registry.register("BookmarkResponse", BookmarkResponseSchema);

  registry.registerPath({
    method: "post",
    path: "/jobs/{jobId}/bookmark",
    tags: ["Bookmarks"],
    summary: "Bookmark a job (Candidate only)",
    security: [{ bearerAuth: [] }],
    request: {
      params: BookmarkJobParamSchema,
    },
    responses: {
      201: {
        description: "Job bookmarked",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ bookmark: BookmarkResponseSchema }),
            }),
          },
        },
      },
      404: {
        description: "Job not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      409: {
        description: "Job already bookmarked",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "delete",
    path: "/jobs/{jobId}/bookmark",
    tags: ["Bookmarks"],
    summary: "Remove a job bookmark (Candidate only)",
    security: [{ bearerAuth: [] }],
    request: {
      params: BookmarkJobParamSchema,
    },
    responses: {
      200: {
        description: "Bookmark removed",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              message: z
                .string()
                .openapi({ example: "Bookmark removed successfully" }),
            }),
          },
        },
      },
      404: {
        description: "Bookmark not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/bookmarks/me",
    tags: ["Bookmarks"],
    summary:
      "List candidate's bookmarked jobs (filterable by job status, location, workType)",
    security: [{ bearerAuth: [] }],
    request: {
      query: BookmarkQuerySchema,
    },
    responses: {
      200: {
        description: "Paginated bookmarked jobs",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              meta: PaginationMetaSchema,
            }),
          },
        },
      },
    },
  });
};
