import { z } from "zod";
import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { ErrorResponseSchema } from "../../../shared/docs/common.schemas.js";
import {
  CreateProfileSchema,
  ProfileUserParamSchema,
  UpdateProfileSchema,
} from "../dto/profile.dto.js";

export const ProfileResponseSchema = z
  .object({
    id: z.uuid().openapi({ example: "d4e5f6a7-b8c9-0123-def0-123456789abc" }),
    userId: z
      .uuid()
      .openapi({ example: "550e8400-e29b-41d4-a716-446655440000" }),
    bio: z.string().nullable().openapi({
      example:
        "Full-stack TypeScript engineer passionate about scalable cloud systems.",
    }),
    location: z.string().nullable().openapi({ example: "Abuja, Nigeria" }),
    years_of_experience: z.int().nullable().openapi({ example: 4 }),
    skills: z
      .array(z.string())
      .openapi({ example: ["TypeScript", "Node.Js", "PostgreSQL", "Redis"] }),
    resume_Url: z.httpUrl().nullable().openapi({
      example: "https://cloudinary.com",
    }),
    isComplete: z.boolean().openapi({ example: true }),
    createdAt: z.iso
      .datetime()
      .openapi({ example: "2026-12-01T12:00:00.000Z" }),
    updatedAt: z.iso
      .datetime()
      .openapi({ example: "2026-12-03T14:20:00.000Z" }),
  })
  .openapi("ProfileResponse");

export const registerProfileDocs = (registry: OpenAPIRegistry): void => {
  registry.register("CreateProfileInput", CreateProfileSchema);
  registry.register("UpdateProfileInput", UpdateProfileSchema);
  registry.register("ProfileResponse", ProfileResponseSchema);

  registry.registerPath({
    method: "post",
    path: "/profile/me",
    tags: ["Profile"],
    summary: "Create candidate profile (Candidate only",
    security: [{ bearerAuth: [] }],
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: CreateProfileSchema } },
      },
    },
    responses: {
      201: {
        description: "Profile created",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ profile: ProfileResponseSchema }),
            }),
          },
        },
      },
      400: {
        description: "Validation error",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      409: {
        description: "Profile already exists",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/profile/me",
    tags: ["Profile"],
    summary: "Get authenticated candidate's own profile",
    security: [{ bearerAuth: [] }],
    responses: {
      200: {
        description: "Candidate profile retrieved",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ profile: ProfileResponseSchema }),
            }),
          },
        },
      },
      404: {
        description: "Profile not created yet",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "patch",
    path: "/profile/me",
    tags: ["Profile"],
    summary: "Update candidate profile details",
    security: [{ bearerAuth: [] }],
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: UpdateProfileSchema } },
      },
    },
    responses: {
      200: {
        description: "Profile updated",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ profile: ProfileResponseSchema }),
            }),
          },
        },
      },
      400: {
        description: "Validation error",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      404: {
        description: "Profile not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "patch",
    path: "/profile/me/resume",
    tags: ["Profile"],
    summary: "Upload or replace candidate resume (PDF, DOC, DOCX up to 5MB)",
    security: [{ bearerAuth: [] }],
    request: {
      body: {
        required: true,
        content: {
          "multipart/form-data": {
            schema: z.object({
              resume: z.string().openapi({
                type: "string",
                format: "binary",
                description: "Resume file (PDF, DOC, or DOCX, max 5MB",
              }),
            }),
          },
        },
      },
    },
    responses: {
      200: {
        description: "Resume uploaded and profile updated",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ profile: ProfileResponseSchema }),
            }),
          },
        },
      },
      400: {
        description: "Invalid file type, missing file, or exceeds 5MB",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      429: {
        description: "Upload rate limit exceeded",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "delete",
    path: "/profile/me",
    tags: ["Profile"],
    summary: "Delete candidate profile",
    security: [{ bearerAuth: [] }],
    responses: {
      200: {
        description: "Profile deleted",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string(),
              message: z
                .string()
                .openapi({ example: "Profile deleted successfully" }),
            }),
          },
        },
      },
      404: {
        description: "Profile not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "delete",
    path: "/profile/me/resume",
    tags: ["Profile"],
    summary:
      "Delete uploaded resume (Blocked if active PENDING/REVIEWED/INTERVIEW applications exist)",
    security: [{ bearerAuth: [] }],
    responses: {
      200: {
        description: "Resume removed from cloudinary and profile",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ profile: ProfileResponseSchema }),
            }),
          },
        },
      },
      404: {
        description: "Profile or resume not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/profile/{userId}",
    tags: ["Profile"],
    summary: "View a candidate's profile by user ID (Employer or Admin only)",
    security: [{ bearerAuth: [] }],
    request: {
      params: ProfileUserParamSchema,
    },
    responses: {
      200: {
        description: "Candidate profile retrieved",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ profile: ProfileResponseSchema }),
            }),
          },
        },
      },
      403: {
        description: "Forbidden (EMPLOYER or ADMIN only)",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      404: {
        description: "Candidate profile not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });
};
