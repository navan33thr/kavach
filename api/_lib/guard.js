import { createRateLimiter } from '../../server/services/rateLimiter.js';

const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 60 });

/**
 * Wraps Vercel serverless handlers with security headers, CORS_ORIGIN checks, and rate limiting.
 */
export function withApiGuard(handler, allowedMethods = ['GET', 'POST']) {
  return async function guardedHandler(req, res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), geolocation=()');

    const allowedOrigins = (process.env.CORS_ORIGIN || '')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean);
    const requestOrigin = req.headers.origin;

    if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
      res.setHeader('Access-Control-Allow-Origin', requestOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', `${allowedMethods.join(', ')}, OPTIONS`);
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }

    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }

    if (!allowedMethods.includes(req.method)) {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    let rateLimited = false;
    await new Promise((resolve) => {
      limiter(req, res, () => {
        resolve();
      });
      if (res.headersSent) {
        rateLimited = true;
        resolve();
      }
    });

    if (rateLimited || res.headersSent) return undefined;
    return handler(req, res);
  };
}
