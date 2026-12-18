import { rateLimit, type RateLimitRequestHandler } from 'express-rate-limit';

/**
 * Creates a per-app-instance rate limiter for authentication routes so isolated test apps do not share state.
 */
export function createAuthRateLimiter(limit = 10): RateLimitRequestHandler {
  if (!Number.isInteger(limit) || limit <= 0) {
    throw new Error('Rate limit must be a positive integer');
  }

  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many authentication attempts. Try again in 15 minutes.' },
  });
}
