import { redis } from "../config/redis.js";
import { logger } from "./logger.js";

export async function getCache<T>(key: string): Promise<T | null> {
  try {
    const cached = await redis.get(key);

    if (!cached) {
      logger.info({ key }, "CACHE MISS");
      return null;
    }

    logger.info({ key }, "CACHE HIT");
    return JSON.parse(cached) as T;
  } catch (err) {
    logger.error({ err, key }, "Failed to read from redis cache");
    return null;
  }
}

export async function setCache<T>(
  key: string,
  value: unknown,
  ttlSeconds = 300,
): Promise<void> {
  try {
    await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
  } catch (err) {
    logger.error({ err, key }, "Failed to write to Redis cache");
  }
}

export async function deleteCache(key: string): Promise<void> {
  try {
    await redis.del(key);
  } catch (err) {
    logger.error({ err, key }, "Failed to delete Redis cache key");
  }
}

export async function deleteCachedByPattern(pattern: string): Promise<void> {
  try {
    const stream = await redis.scanStream({
      match: pattern,
      count: 100,
    });

    for await (const keys of stream) {
      if (Array.isArray(keys) && keys.length > 0) {
        await redis.del(...keys);
      }
    }
  } catch (err) {
    logger.error({ err, pattern }, "Failed to delete Redis cache by pattern");
  }
}

export function buildListCacheKey(
  prefix: string,
  query: Record<string, unknown>,
): string {
  const sortedQuery = Object.keys(query)
    .filter((k) => query[k] !== undefined)
    .sort()
    .reduce<Record<string, unknown>>((acc, k) => {
      acc[k] = query[k];
      return acc;
    }, {});

  return `${prefix}:list:${JSON.stringify(sortedQuery)}`;
}
