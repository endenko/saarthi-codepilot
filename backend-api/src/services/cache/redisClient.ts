import Redis from 'ioredis';
import { AppConfig } from '../../config/env';
import { Logger } from '../../utils/logger';

export interface DailyRateLimitResult {
  allowed: boolean;
  count: number;
  limit: number;
  remaining: number;
  resetAt: string;
  retryAfterSeconds: number;
}

export interface RateLimitStore {
  readonly mode: 'redis' | 'memory';
  consumeDailyQuota(clientKey: string, limit: number): Promise<DailyRateLimitResult>;
  close(): Promise<void>;
}

/**
 * Atomic Lua script: increments the daily counter and sets TTL on first hit,
 * preventing race conditions where INCR succeeds without EXPIRE.
 */
const ATOMIC_INCR_EXPIRE_LUA = `
local current = redis.call("INCR", KEYS[1])
if current == 1 then
  redis.call("EXPIRE", KEYS[1], tonumber(ARGV[1]))
end
local ttl = redis.call("TTL", KEYS[1])
return {current, ttl}
`;

function getUtcDayWindow(): { dayBucket: string; secondsUntilUtcMidnight: number; resetAt: string } {
  const now = new Date();
  const nextMidnight = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0)
  );
  const secondsUntilUtcMidnight = Math.max(
    1,
    Math.ceil((nextMidnight.getTime() - now.getTime()) / 1000)
  );
  const dayBucket = now.toISOString().slice(0, 10);
  return {
    dayBucket,
    secondsUntilUtcMidnight,
    resetAt: nextMidnight.toISOString(),
  };
}

export class InMemoryRateLimitStore implements RateLimitStore {
  public readonly mode = 'memory' as const;
  private readonly counters = new Map<string, { count: number; expiresAtMs: number }>();

  async consumeDailyQuota(clientKey: string, limit: number): Promise<DailyRateLimitResult> {
    const { dayBucket, secondsUntilUtcMidnight, resetAt } = getUtcDayWindow();
    const bucketKey = `saarthi:rl:${dayBucket}:${clientKey}`;
    const nowMs = Date.now();
    const existing = this.counters.get(bucketKey);

    let count = 1;
    if (existing && existing.expiresAtMs > nowMs) {
      count = existing.count + 1;
      existing.count = count;
    } else {
      this.counters.set(bucketKey, {
        count: 1,
        expiresAtMs: nowMs + secondsUntilUtcMidnight * 1000,
      });
    }

    const allowed = count <= limit;
    return {
      allowed,
      count,
      limit,
      remaining: Math.max(0, limit - count),
      resetAt,
      retryAfterSeconds: secondsUntilUtcMidnight,
    };
  }

  async close(): Promise<void> {
    this.counters.clear();
  }
}

export class RedisRateLimitStore implements RateLimitStore {
  public readonly mode = 'redis' as const;
  private readonly fallbackMemory = new InMemoryRateLimitStore();

  constructor(
    private readonly redis: Redis,
    private readonly logger: Logger
  ) {}

  async consumeDailyQuota(clientKey: string, limit: number): Promise<DailyRateLimitResult> {
    const { dayBucket, secondsUntilUtcMidnight } = getUtcDayWindow();
    const redisKey = `saarthi:rl:free:${dayBucket}:${clientKey}`;

    try {
      const raw = (await this.redis.eval(
        ATOMIC_INCR_EXPIRE_LUA,
        1,
        redisKey,
        secondsUntilUtcMidnight
      )) as [number, number];

      const count = Number(raw[0]);
      const ttl = Math.max(1, Number(raw[1] > 0 ? raw[1] : secondsUntilUtcMidnight));
      const allowed = count <= limit;

      return {
        allowed,
        count,
        limit,
        remaining: Math.max(0, limit - count),
        resetAt: new Date(Date.now() + ttl * 1000).toISOString(),
        retryAfterSeconds: ttl,
      };
    } catch (error) {
      this.logger.warn('Redis rate-limit check failed; falling back to local memory bucket', {
        reason: error instanceof Error ? error.message : 'redis_error',
      });
      return this.fallbackMemory.consumeDailyQuota(clientKey, limit);
    }
  }

  async close(): Promise<void> {
    await this.redis.quit().catch(() => {
      this.redis.disconnect();
    });
  }
}

export function createRateLimitStore(config: AppConfig, logger: Logger): RateLimitStore {
  if (!config.REDIS_URL) {
    logger.info('REDIS_URL not configured; using in-memory daily rate limit store');
    return new InMemoryRateLimitStore();
  }

  const redis = new Redis(config.REDIS_URL, {
    maxRetriesPerRequest: 2,
    enableReadyCheck: true,
    lazyConnect: true,
  });

  redis.on('error', (err) => {
    logger.warn('Redis connection error', { reason: err.message });
  });

  return new RedisRateLimitStore(redis, logger);
}
