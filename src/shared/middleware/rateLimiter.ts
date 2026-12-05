import type { Request, Response, NextFunction } from "express";
import { redis } from "../config/redis.js";
import { logger } from "../lib/logger.js";

interface RateLimiterOptions {
  prefix: string;
  windowSeconds: number;
  maxRequests: number;
  message?: string;
  keyGenerator?: (req: Request) => string;
}

export function createRateLimiter({
  prefix,
  windowSeconds,
  maxRequests,
  message = "Too many requests, please try again later",
  keyGenerator = (req) => req.ip || "unknown",
}: RateLimiterOptions) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const identifier = keyGenerator(req);
      const rateLimitKey = `rate_limit:${prefix}:${identifier}`;

      const rateLimitCounter = await redis.incr(rateLimitKey);

      if (rateLimitCounter === 1) {
        await redis.expire(rateLimitKey, windowSeconds);
      } else {
        const ttl = await redis.ttl(rateLimitKey);
        if (ttl === -1) {
          await redis.expire(rateLimitKey, windowSeconds);
        }
      }

      const remaining = Math.max(0, maxRequests - rateLimitCounter);

      res.setHeader("X-RateLimit-Limit", maxRequests);
      res.setHeader("X-RateLimit-Remaining", remaining);

      if (rateLimitCounter > maxRequests) {
        return res.status(429).json({
          success: false,
          message,
          code: "TOO_MANY_REQUESTS",
        });
      }
      next();
    } catch (err) {
      logger.error({ err }, "Redis rate limiter error");
      next();
    }
  };
}

export const globalLimiter = createRateLimiter({
  prefix: "global",
  windowSeconds: 60,
  maxRequests: 100,
  keyGenerator: (req) => req.ip || "unknown",
});

export const authLimiter = createRateLimiter({
  prefix: "auth",
  windowSeconds: 15 * 60,
  maxRequests: 10,
  message: "Too many authentication attempts, please try again in 15 minutes",
  keyGenerator: (req) => {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    return email ? `${req.ip || "unknown"}:${email}` : req.ip || "unknown";
  },
});

export const uploadLimiter = createRateLimiter({
  prefix: "upload",
  windowSeconds: 60 * 60,
  maxRequests: 10,
  message: "Upload limit reached, please try again in an hour",
  keyGenerator: (req) => req.currentUser?.id || req.ip || "unknown",
});
