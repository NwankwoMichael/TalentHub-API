import express from "express";
import cors from "cors";
import helmet from "helmet";
import { globalErrorHandler } from "./shared/middleware/globalErrorHandler.js";
import { talenthubSystemRouter } from "./shared/talentHubRouters/talentHubSystemRouter.js";
import { talentHubAPIRouter } from "./shared/talentHubRouters/talentHubAPIRouters.js";
import { talenthubDocsRouter } from "./shared/talentHubRouters/talentHubDocsRouter.js";
import { rootRouter } from "./modules/root/route/rootRouter.js";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'", "https:"],
          imgSrc: ["'self'", "data:", "https:"],
          upgradeInsecureRequests: null,
        },
      },
    }),
  );

  const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
    : "*";

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: allowedOrigins !== "*",
    }),
  );

  app.use(express.json({ limit: "1mb" }));

  app.use(
    express.urlencoded({
      extended: true,
      limit: "1mb",
    }),
  );

  app.use("/", rootRouter);

  app.use("/talenthub/api/v1", talenthubDocsRouter);

  app.use("/talenthub/v1/system", talenthubSystemRouter);

  app.use("/talenthub/api/v1", talentHubAPIRouter);

  app.use(globalErrorHandler);

  return app;
}
