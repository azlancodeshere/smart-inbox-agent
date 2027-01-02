import Redis from "ioredis";

const DEFAULT_TTL_SECONDS = 30;

function resolveRedisUrl(): string {
  const raw = process.env.REDIS_URL?.trim();
  if (raw) {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === "redis:" || parsed.protocol === "rediss:") {
        return raw;
      }
    } catch {
      console.warn("[redis] invalid REDIS_URL; falling back to redis://localhost:6379");
      return "redis://localhost:6379";
    }
    console.warn("[redis] invalid REDIS_URL; falling back to redis://localhost:6379");
  }
  return "redis://localhost:6379";
}

const client = new Redis(resolveRedisUrl(), {
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
  retryStrategy: (times) => Math.min(times * 500, 5000),
});

client.on("error", (err) => {
  console.warn(`[redis] ${err.message}`);
});

function isReady(): boolean {
  return client.status === "ready";
}

export async function redisStatus(): Promise<"up" | "down"> {
  if (!isReady()) return "down";
  try {
    return (await client.ping()) === "PONG" ? "up" : "down";
  } catch {
    return "down";
  }
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  if (!isReady()) return null;
  try {
    const raw = await client.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch (err) {
    console.warn("[redis] cache get failed:", err instanceof Error ? err.message : err);
    return null;
  }
}

export async function cacheSet(
  key: string,
  value: unknown,
  ttlSeconds = DEFAULT_TTL_SECONDS,
): Promise<void> {
  if (!isReady()) return;
  try {
    await client.set(key, JSON.stringify(value), "EX", ttlSeconds);
  } catch (err) {
    console.warn("[redis] cache set failed:", err instanceof Error ? err.message : err);
  }
}

export async function cacheDel(...keys: string[]): Promise<void> {
  if (!isReady() || keys.length === 0) return;
  try {
    await client.del(...keys);
  } catch (err) {
    console.warn("[redis] cache delete failed:", err instanceof Error ? err.message : err);
  }
}

export function userCacheKey(userId: string, kind: "emails" | "settings"): string {
  return `emailbot:${kind}:${userId}`;
}

export async function invalidateUserCache(userId: string): Promise<void> {
  await cacheDel(userCacheKey(userId, "emails"), userCacheKey(userId, "settings"));
}

export async function closeRedis(): Promise<void> {
  try {
    await client.quit();
  } catch {
    client.disconnect();
  }
}
