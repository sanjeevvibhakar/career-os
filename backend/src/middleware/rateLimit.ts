import { rateLimit } from 'express-rate-limit';

/**
 * Creates a per-app-instance rate limiter for authentication routes so isolated test apps do not share state.
 */
export function createAuthRateLimiter(max = 10) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many authentication attempts. Try again in 15 minutes.' },
  });
}
