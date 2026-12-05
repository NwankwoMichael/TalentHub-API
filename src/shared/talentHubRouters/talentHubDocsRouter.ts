import { Router, type Request, type Response } from "express";
import swaggerUi from "swagger-ui-express";
import { openApiDocument } from "../../shared/docs/openapi.js";

const talenthubDocsRouter = Router();

// Raw OpenAPI JSON spec useful for importing into postman/Insomnia
talenthubDocsRouter.get("/docs.json", (_req: Request, res: Response) => {
  res.setHeader("Content-Type", "application/json");
  res.send(openApiDocument);
});

// Interactive Swagger UI
talenthubDocsRouter.use(
  "/docs",
  swaggerUi.serve,
  swaggerUi.setup(openApiDocument, {
    customSiteTitle: "TalentHub API Docs",
    swaggerOptions: {
      persistAuthorization: true, // JWT saved across browser refreshes
    },
  }),
);

export { talenthubDocsRouter };
