export const LEAD_RATE_LIMIT = {
  windowMs: 10 * 60 * 1000,
  max: 6,
} as const;

type Bucket = { count: number; resetAt: number };

export type RateLimitResult =
  | { ok: true }
  | { ok: false; retryAfterSec: number };

export function createLeadRateLimiter(
  options: { windowMs?: number; max?: number; now?: () => number } = {},
) {
  const windowMs = options.windowMs ?? LEAD_RATE_LIMIT.windowMs;
  const max = options.max ?? LEAD_RATE_LIMIT.max;
  const now = options.now ?? Date.now;
  const buckets = new Map<string, Bucket>();

  function prune(current: number) {
    if (buckets.size < 5000) return;
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= current) buckets.delete(key);
    }
  }

  return {
    check(ip: string): RateLimitResult {
      const current = now();
      prune(current);
      const key = ip || "unknown";
      const existing = buckets.get(key);
      if (!existing || existing.resetAt <= current) {
        buckets.set(key, { count: 1, resetAt: current + windowMs });
        return { ok: true };
      }
      if (existing.count >= max) {
        return {
          ok: false,
          retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - current) / 1000)),
        };
      }
      existing.count += 1;
      return { ok: true };
    },
    reset() {
      buckets.clear();
    },
  };
}

export const leadRateLimiter = createLeadRateLimiter();
