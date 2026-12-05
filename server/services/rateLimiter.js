/**
 * Lightweight per-IP sliding-window rate limiter middleware for Express.
 */
export function createRateLimiter({ windowMs = 60_000, maxRequests = 60 } = {}) {
  const hits = new Map();

  return function rateLimiter(req, res, next) {
    const now = Date.now();
    const ip =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : '') ||
      req.ip ||
      'unknown';

    const record = hits.get(ip);
    if (!record || now > record.resetAt) {
      if (hits.size > 2000) {
        for (const [k, v] of hits.entries()) {
          if (now > v.resetAt) hits.delete(k);
        }
      }
      hits.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }

    record.count += 1;
    if (record.count > maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((record.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: `Rate limit exceeded. Please wait ${retryAfterSec}s before trying again.`,
      });
    }

    return next();
  };
}
