import { z } from "zod";
import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { ApplicationStatus } from "@prisma/client";
import {
  ErrorResponseSchema,
  PaginationMetaSchema,
} from "../../../shared/docs/common.schemas.js";
import {
  ApplicationParamSchema,
  ApplicationQuerySchema,
  CreateApplicationSchema,
  JobApplyParamsSchema,
  UpdateApplicationStatusSchema,
} from "../dto/application.dto.js";

export const ApplicationResponseSchema = z
  .object({
    id: z.uuid().openapi({ example: "e9f0a1b2-c3d4-5678-90ab-cdef12345678" }),
    userId: z
      .uuid()
      .openapi({ example: "550e8400-e29b-41d4-a716-446655440000" }),
    jobId: z
      .uuid()
      .openapi({ example: "c7d8e9f0-1234-5678-9abc-def012345678" }),
    coverLetter: z.string().nullable().openapi({
      example:
        "I have 4+ years building distributed Node.js and PostgreSQL backends...",
    }),
    status: z
      .enum(ApplicationStatus)
      .openapi({ example: ApplicationStatus.PENDING }),
    createdAt: z.iso
      .datetime()
      .openapi({ example: "2026-12-03T10:00:00.000Z" }),
    updatedAt: z.iso
      .datetime()
      .openapi({ example: "2026-12-03T10:00:00.000Z" }),
  })
  .openapi("ApplicationResponse");

export const registerApplicationDocs = (registry: OpenAPIRegistry): void => {
  registry.register("CreateApplicationInput", CreateApplicationSchema);
  registry.register(
    "UpdateApplicationStatusInput",
    UpdateApplicationStatusSchema,
  );
  registry.register("ApplicationResponse", ApplicationResponseSchema);

  registry.registerPath({
    method: "post",
    path: "/jobs/{jobId}/apply",
    tags: ["Applications"],
    summary:
      "Apply to a job (Candidate with complete profile & resume required)",
    security: [{ bearerAuth: [] }],
    request: {
      params: JobApplyParamsSchema,
      body: {
        required: true,
        content: {
          "application/json": { schema: CreateApplicationSchema },
        },
      },
    },
    responses: {
      201: {
        description: "Application submitted",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ application: ApplicationResponseSchema }),
            }),
          },
        },
      },
      400: {
        description: "Incomplete profile, missing resume, or closed job",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      409: {
        description: "Already applied to this job",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/jobs/{jobId}/applications",
    tags: ["Applications"],
    summary:
      "List all applications for a specific job (Company Owner or Admin)",
    security: [{ bearerAuth: [] }],
    request: {
      params: JobApplyParamsSchema,
      query: ApplicationQuerySchema,
    },
    responses: {
      200: {
        description: "Paginated job applications",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              meta: PaginationMetaSchema,
              data: z.object({
                application: z.array(ApplicationResponseSchema),
              }),
            }),
          },
        },
      },
      403: {
        description: "Forbidden (must own job's company or be Admin)",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      404: {
        description: "Job not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/applications/me",
    tags: ["Applications"],
    summary:
      "List authenticated candidate's applications (paginated & filterable",
    security: [{ bearerAuth: [] }],
    request: {
      query: ApplicationQuerySchema,
    },
    responses: {
      200: {
        description: "Candidate's applications retrieved",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              meta: PaginationMetaSchema,
              data: z.object({
                application: z.array(ApplicationResponseSchema),
              }),
            }),
          },
        },
      },
    },
  });

  registry.registerPath({
    method: "patch",
    path: "/applications/{applicationId}/status",
    tags: ["Applications"],
    summary: "Update application pipeline status (Employer or Admin)",
    security: [{ bearerAuth: [] }],
    request: {
      params: ApplicationParamSchema,
      body: {
        required: true,
        content: {
          "application/json": { schema: UpdateApplicationStatusSchema },
        },
      },
    },
    responses: {
      200: {
        description: "Application status updated",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ application: ApplicationResponseSchema }),
            }),
          },
        },
      },
      400: {
        description: "Invalid status transition",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      403: {
        description: "Forbidden",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      404: {
        description: "Application not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "patch",
    path: "/applications/{applicationId}/withdraw",
    tags: ["Applications"],
    summary: "Withdraw a submitted application (Candidate only)",
    security: [{ bearerAuth: [] }],
    request: {
      params: ApplicationParamSchema,
    },
    responses: {
      200: {
        description: "Application withdrawn (status set to WITHDRAWN)",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ application: ApplicationResponseSchema }),
            }),
          },
        },
      },
      400: {
        description: "Application cannot be withdrawn in its current state",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      403: {
        description: "Forbidden (not application owner)",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      404: {
        description: "Application not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });
};
