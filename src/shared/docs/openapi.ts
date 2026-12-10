import "../lib/zod-openapi.js"; // Mandatory first import!
import {
  OpenAPIRegistry,
  OpenApiGeneratorV3,
} from "@asteasolutions/zod-to-openapi";
import { ErrorResponseSchema, PaginationMetaSchema } from "./common.schemas.js";
import { registerAuthDocs } from "../../modules/auth/docs/auth.docs.js";
import { registerCompanyDocs } from "../../modules/company/docs/company.docs.js";
import { registerJobDocs } from "../../modules/job/docs/job.docs.js";
import { registerProfileDocs } from "../../modules/profile/docs/profile.docs.js";
import { registerApplicationDocs } from "../../modules/application/docs/application.docs.js";
import { registerBookmarkDocs } from "../../modules/bookmark/docs/bookmark.docs.js";
import { registerNotificationDocs } from "../../modules/notification/docs/notification.docs.js";

const registry = new OpenAPIRegistry();

// Register JWT Bearer authentication globally (enables the "Authorize" button in swagger UI)
registry.registerComponent("securitySchemes", "bearerAuth", {
  type: "http",
  scheme: "bearer",
  bearerFormat: "JWT",
  description: "Enter your JWT token (without the 'Bearer ' prefix)",
});

// Register shared schemas
registry.register("ErrorResponse", ErrorResponseSchema);
registry.register("PaginationMeta", PaginationMetaSchema);

// Refister module documentation
registerAuthDocs(registry);
registerCompanyDocs(registry);
registerJobDocs(registry);
registerProfileDocs(registry);
registerApplicationDocs(registry);
registerBookmarkDocs(registry);
registerNotificationDocs(registry);

const generator = new OpenApiGeneratorV3(registry.definitions);

export const openApiDocument = generator.generateDocument({
  openapi: "3.0.0",
  info: {
    title: "TalentHub API",
    version: "1.0.0",
    description: "Production-grade job-matching REST API documentation.",
  },
  servers: [
    {
      url: "/talenthub/api/v1",
      description: "API v1 Base Path",
    },
  ],
});
