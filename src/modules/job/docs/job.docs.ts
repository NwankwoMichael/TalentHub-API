import { z } from "zod";
import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import {
  JobExperienceLevel,
  JobLocation,
  JobStatus,
  JobType,
} from "@prisma/client";

import {
  ErrorResponseSchema,
  PaginationMetaSchema,
} from "../../../shared/docs/common.schemas.js";
import {
  CreateJobSchema,
  JobIdParamSchema,
  JobSlugParamSchema,
  ListJobsQuerySchema,
  UpdateJobSchema,
} from "../dto/job.dto.js";

import { CompanyIdParamSchema } from "../../company/dto/company.dto.js";
import { registerCompanyDocs } from "../../company/docs/company.docs.js";

export const JobResponseSchema = z
  .object({
    id: z.uuid().openapi({ example: "c7d8e9f0-1234-5678-9abc-def012345678" }),
    companyId: z
      .uuid()
      .openapi({ example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890" }),
    title: z.string().openapi({ example: "Senior Backend Engineer (Node.js" }),
    slug: z
      .string()
      .openapi({ example: "senior-backend-engineer-nodejs-a1b2c3" }),
    description: z.string().openapi({
      example:
        "We are looking for a Senior Backend Engineer to design and scale distributed REST APIs...",
    }),
    salaryMin: z.int().nullable().openapi({ example: 120000 }),
    salaryMax: z.int().nullable().openapi({ example: 160000 }),
    location: z.enum(JobLocation).openapi({ example: JobLocation.REMOTE }),
    workType: z.enum(JobType).openapi({ example: JobType.FULLTIME }),
    experienceLevel: z
      .enum(JobExperienceLevel)
      .openapi({ example: JobExperienceLevel.SENIOR }),
    status: z.enum(JobStatus).openapi({ example: JobStatus.ACTIVE }),
    createdAt: z.iso
      .datetime()
      .openapi({ example: "2026-12-02T09:15:00.000z" }),
    updatedAt: z.iso
      .datetime()
      .openapi({ example: "2026-12-02T09:15:00.000Z" }),
  })
  .openapi("JobResponse");

export const registerJobDocs = (registry: OpenAPIRegistry): void => {
  registry.register("CreateJobInput", CreateJobSchema);
  registry.register("UpdateJobInput", UpdateJobSchema);
  registry.register("JobResponse", JobResponseSchema);

  registry.registerPath({
    method: "get",
    path: "/jobs",
    tags: ["Jobs"],
    summary: "Search and filter jobs (paginated)",
    request: {
      query: ListJobsQuerySchema,
    },
    responses: {
      200: {
        description: "Paginated job listings",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              meta: PaginationMetaSchema,
              data: z.object({ jobs: z.array(JobResponseSchema) }),
            }),
          },
        },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/jobs/slug/{slug}",
    tags: ["Jobs"],
    summary: "Get job details by slug",
    request: {
      params: JobSlugParamSchema,
    },
    responses: {
      200: {
        description: "Job details",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ job: JobResponseSchema }),
            }),
          },
        },
      },
      404: {
        description: "Job not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/jobs/company/{id}",
    tags: ["Jobs"],
    summary: "List all jobs posted by a specific company",
    request: {
      params: CompanyIdParamSchema,
    },
    responses: {
      200: {
        description: "Company jobs retrieved",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ jobs: z.array(JobResponseSchema) }),
            }),
          },
        },
      },
      404: {
        description: "Company not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/jobs/{id}",
    tags: ["Jobs"],
    summary: "Get job details by ID",
    request: {
      params: JobIdParamSchema,
    },
    responses: {
      200: {
        description: "Job details",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ job: JobResponseSchema }),
            }),
          },
        },
      },
      404: {
        description: "Job not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "post",
    path: "/jobs",
    tags: ["Jobs"],
    summary: "Create a new job listing (Company Owner or Admin)",
    security: [{ bearerAuth: [] }],
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: CreateJobSchema } },
      },
    },
    responses: {
      201: {
        description: "Job created",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ job: JobResponseSchema }),
            }),
          },
        },
      },
      400: {
        description: "Validation error (e.g., salaryMax < salaryMin",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      403: {
        description: "Forbidden (must own company or be Admin)",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "patch",
    path: "/jobs/{id}",
    tags: ["Jobs"],
    summary: "Update an existing job listing",
    security: [{ bearerAuth: [] }],
    request: {
      params: JobIdParamSchema,
      body: {
        required: true,
        content: { "application/json": { schema: UpdateJobSchema } },
      },
    },
    responses: {
      200: {
        description: "Job updated",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ job: JobResponseSchema }),
            }),
          },
        },
      },
      403: {
        description: "Forbidden",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      404: {
        description: "Job not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "delete",
    path: "/jobs/{id}",
    tags: ["Jobs"],
    summary: "Delete a job listing (Blocked if applications exists)",
    security: [{ bearerAuth: [] }],
    request: {
      params: JobIdParamSchema,
    },
    responses: {
      200: {
        description: "Job deleted",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              message: z
                .string()
                .openapi({ example: "Job deleted successfully" }),
            }),
          },
        },
      },
      400: {
        description: "Cannot delete job with existing applications",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      403: {
        description: "Forbidden",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      404: {
        description: "Job not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });
};
