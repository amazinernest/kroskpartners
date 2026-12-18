/**
 * Small fixed-window rate limiter. In-memory, so limits are per server
 * instance — adequate for form abuse protection on a single region deployment.
 * For multi-instance deployments, back this with Redis/Upstash.
 */
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    if (buckets.size > 5000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
    return { ok: true, remaining: limit - 1 };
  }
  b.count++;
  return { ok: b.count <= limit, remaining: Math.max(0, limit - b.count), retryAfter: Math.ceil((b.reset - now) / 1000) };
}

/** True when `key` has already used up `limit` hits in its current window (does not count a hit). */
export function isLimited(key: string, limit: number) {
  const b = buckets.get(key);
  return Boolean(b && b.reset > Date.now() && b.count >= limit);
}
