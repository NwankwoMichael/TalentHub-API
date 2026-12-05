import { z } from "zod";

export const ErrorResponseSchema = z
  .object({
    status: z.string().openapi({ example: "error" }),
    message: z.string().openapi({ example: "Validation failed" }),
    errors: z
      .array(
        z.object({
          field: z.string().openapi({ example: "email" }),
          message: z.string().openapi({ example: "Invalid email address" }),
        }),
      )
      .optional(),
  })
  .openapi("ErrorResponse");

export const PaginationMetaSchema = z
  .object({
    total: z.int().openapi({ example: 42 }),
    page: z.int().openapi({ example: 1 }),
    limit: z.int().openapi({ example: 10 }),
    totalPages: z.int().openapi({ example: 5 }),
  })
  .openapi("PaginationMeta");
