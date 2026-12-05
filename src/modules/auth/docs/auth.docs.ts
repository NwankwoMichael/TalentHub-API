import "../../../shared/docs/openapi.js";
import { z } from "zod";
import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { ErrorResponseSchema } from "../../../shared/docs/common.schemas.js";
import { RegisterSchema } from "../dto/register/register.validation.dto.js";
import { LoginSchema } from "../dto/login/login.validation.dto.js";

const AuthUserResponseSchema = z
  .object({
    id: z.uuid().openapi({ example: "550a8400-e29b-41d4-a716-446655440000" }),
    email: z.email().openapi({ example: "jane.doe@example.com" }),
    role: z
      .enum(["ADMIN", "EMPLOYER", "CANDIDATE"])
      .openapi({ example: "CANDIDATE" }),
    status: z
      .enum(["ACTIVE", "SUSPENDED", "DEACTIVATED"])
      .openapi({ example: "ACTIVE" }),
    createdAt: z.iso
      .datetime()
      .openapi({ example: "2026-12-02T10:30:00.000Z" }),
  })
  .openapi("AuthUserResponse");

const AuthSuccessResponseSchema = z
  .object({
    status: z.string().openapi({ example: "success" }),
    token: z
      .string()
      .openapi({ example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9" }),
    data: z.object({
      user: AuthUserResponseSchema,
    }),
  })
  .openapi("AuthSuccessResponse");

export const registerAuthDocs = (registry: OpenAPIRegistry): void => {
  // 1. Register reusable schemas so they appear in swagger's "Schemas" section
  registry.register("RegisterInput", RegisterSchema);
  registry.register("LoginInput", LoginSchema);
  registry.register("AuthUserResponse", AuthUserResponseSchema);
  registry.register("AuthSuccessResponse", AuthSuccessResponseSchema);

  // 2. Document POST /auth/register
  registry.registerPath({
    method: "post",
    path: "/auth/register",
    tags: ["Auth"],
    summary: "Register a new user account",
    description:
      "Creates a Candidate or Employer account and returns a signed JWT.",
    request: {
      body: {
        required: true,
        content: {
          "application/json": {
            schema: RegisterSchema,
          },
        },
      },
    },
    responses: {
      200: {
        description: "Account created successfully",
        content: {
          "application/json": {
            schema: AuthSuccessResponseSchema,
          },
        },
      },
      400: {
        description: "Validation error",
        content: {
          "application/json": {
            schema: ErrorResponseSchema,
          },
        },
      },
      409: {
        description: "Email already registered",
        content: {
          "application/json": {
            schema: ErrorResponseSchema,
          },
        },
      },
      429: {
        description: "Too many authentication attempts",
        content: {
          "application/json": {
            schema: ErrorResponseSchema,
          },
        },
      },
    },
  });

  //   3. Document POST /auth/login
  registry.registerPath({
    method: "post",
    path: "/auth/login",
    tags: ["Auth"],
    summary: "Authenticate user and issue JWT",
    request: {
      body: {
        required: true,
        content: {
          "application/json": {
            schema: LoginSchema,
          },
        },
      },
    },
    responses: {
      200: {
        description: "Login successful",
        content: {
          "application/json": {
            schema: AuthSuccessResponseSchema,
          },
        },
      },
      401: {
        description: "Invalid credentials or account suspended/deactivated",
        content: {
          "application/json": {
            schema: ErrorResponseSchema,
          },
        },
      },
      429: {
        description: "Too many authentication attempts",
        content: {
          "application/json": {
            schema: ErrorResponseSchema,
          },
        },
      },
    },
  });

  //   4. Document GET /auth/me (Protected route example)
  registry.registerPath({
    method: "get",
    path: "/auth/me",
    tags: ["Auth"],
    summary: "Get currently authenticated user",
    security: [{ bearerAuth: [] }], // lock icon in swagger UI
    responses: {
      200: {
        description: "Current user retrieved",
        content: {
          "application/json": {
            schema: z.object({
              status: z.string().openapi({ example: "success" }),
              data: z.object({
                user: AuthUserResponseSchema,
              }),
            }),
          },
        },
      },
      401: {
        description: "Missing or invalid Bearer token",
        content: {
          "application/json": {
            schema: ErrorResponseSchema,
          },
        },
      },
    },
  });
};
