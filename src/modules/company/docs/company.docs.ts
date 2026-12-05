import { z } from "zod";
import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { CompanySize } from "@prisma/client";
import {
  ErrorResponseSchema,
  PaginationMetaSchema,
} from "../../../shared/docs/common.schemas.js";
import {
  CompanyIdParamSchema,
  CompanyOwnerIdParamSchema,
  CompanySlugParamSchema,
  CreateCompanySchema,
  ListCompaniesQuerySchema,
  UpdateCompanySchema,
} from "../dto/company.dto.js";

export const CompanyResponseSchema = z
  .object({
    id: z.uuid().openapi({ example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890" }),
    ownerId: z
      .uuid()
      .openapi({ example: "550e8400-e29b-41d4-a716-446655440000" }),
    name: z.string().openapi({ example: "Paystack-technologies" }),
    slug: z.string().openapi({ example: "paystack-technologies" }),
    description: z.string().openapi({
      example: "Modern online and offline payments infrastructure for Africa",
    }),
    industry: z.string().openapi({ example: "Fintech" }),
    website: z.httpUrl().openapi({ example: "https://paystack.com" }),
    headquarters: z.string().openapi({ example: "Lagos, Nigeria" }),
    size: z.enum(CompanySize).openapi({ example: CompanySize.SIZE_201_500 }),
    logoUrl: z.httpUrl().nullable().openapi({ example: "https://example.com" }),
    foundedYear: z.int().nullable().openapi({ example: 2015 }),
    createdAt: z.iso
      .datetime()
      .openapi({ example: "2026-12-01T08:00:00.000z" }),
    updatedAt: z.iso
      .datetime()
      .openapi({ example: "2026-12-01T08:00:00.000z" }),
  })
  .openapi("CompanyResponse");

export const registerCompanyDocs = (registry: OpenAPIRegistry): void => {
  registry.register("CreateCompanyInput", CreateCompanySchema);
  registry.register("UpdateCompanyInput", UpdateCompanySchema);
  registry.register("CompanyResponse", CompanyResponseSchema);

  registry.registerPath({
    method: "get",
    path: "/companies",
    tags: ["Companies"],
    summary: "List all companies {paginated}",
    request: {
      query: ListCompaniesQuerySchema,
    },
    responses: {
      200: {
        description: "Paginated list of companies",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              meta: PaginationMetaSchema,
              data: z.object({ companies: z.array(CompanyResponseSchema) }),
            }),
          },
        },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/companies/slug/{slug}",
    tags: ["Companies"],
    summary: "Get company details by slug",
    request: {
      params: CompanySlugParamSchema,
    },
    responses: {
      200: {
        description: "Company details",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ company: CompanyResponseSchema }),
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
    path: "/companies/owner/me",
    tags: ["Companies"],
    summary: "Get all companies owned by the authenticated Employer/Admin",
    security: [{ bearerAuth: [] }],
    responses: {
      200: {
        description: "Owned companies retrieved",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ companies: z.array(CompanyResponseSchema) }),
            }),
          },
        },
      },
      401: {
        description: "Unauthorized",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      403: {
        description: "Forbidden (EMPLOYER or ADMIN only)",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/companies/owner/{ownerId}",
    tags: ["Companies"],
    summary: "Get companies by owner ID (Admin only)",
    security: [{ bearerAuth: [] }],
    request: {
      params: CompanyOwnerIdParamSchema,
    },
    responses: {
      200: {
        description: "Companies retrieved",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ companies: z.array(CompanyResponseSchema) }),
            }),
          },
        },
      },
      403: {
        description: "Forbidden (Admin only",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      404: {
        description: "Owner or companies not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/companies/{id}",
    tags: ["Companies"],
    summary: "Get company details by ID",
    request: {
      params: CompanyIdParamSchema,
    },
    responses: {
      200: {
        description: "Company details",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ company: CompanyResponseSchema }),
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
    method: "post",
    path: "/companies",
    tags: ["Companies"],
    summary: "Create a new company profile (Employer only)",
    security: [{ bearerAuth: [] }],
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: CreateCompanySchema } },
      },
    },
    responses: {
      201: {
        description: "Company created",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ company: CompanyResponseSchema }),
            }),
          },
        },
      },
      400: {
        description: "Validation error",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      403: {
        description: "Forbidden (EMPLOYER only)",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "patch",
    path: "/companies/{id}",
    tags: ["Companies"],
    summary: "Update a company (Owner or Admin)",
    security: [{ bearerAuth: [] }],
    request: {
      params: CompanyIdParamSchema,
      body: {
        required: true,
        content: { "application/json": { schema: UpdateCompanySchema } },
      },
    },
    responses: {
      200: {
        description: "Company updated",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({ company: CompanyResponseSchema }),
            }),
          },
        },
      },
      403: {
        description: "Not company owner or Admin",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      404: {
        description: "Company not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "delete",
    path: "/companies/{id}",
    tags: ["Companies"],
    summary: "Delete a company (Blocked if active jobs exist)",
    security: [{ bearerAuth: [] }],
    request: {
      params: CompanyIdParamSchema,
    },
    responses: {
      200: {
        description: "Company deleted",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              message: z
                .string()
                .openapi({ example: "Company deleted successfully" }),
            }),
          },
        },
      },
      400: {
        description: "Cannot delete company with active jobs",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      403: {
        description: "Not company owner or Admin",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
      404: {
        description: "Company not found",
        content: { "application/json": { schema: ErrorResponseSchema } },
      },
    },
  });
};
