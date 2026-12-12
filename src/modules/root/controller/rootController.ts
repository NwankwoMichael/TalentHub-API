import type { Request, Response, NextFunction } from "express";
import { catchAsync } from "../../../shared/utils/catchAsync.js";

export const getApiInfo = catchAsync(
  async (_req: Request, res: Response, _next: NextFunction) => {
    res.status(200).json({
      success: true,
      service: "TalentHub API",
      description: "Event-driven recruitment platform REST API",
      status: "operational",
      version: "1.0.0",
      documentation: "/talenthub/api/v1/docs",
      openApiSpec: "/talenthub/api/v1/docs.json",
      healthCheck: "/talenthub/v1/system/health",
      readinessCheck: "/talenthub/v1/system/health/db",
    });
  },
);
