import rateLimit from "express-rate-limit";
import { env } from "../config/env";

export const globalRateLimiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  max:      env.isDev ? 5000 : Math.max(env.rateLimit.max, 1000),
  skip:     () => env.isDev,
  standardHeaders: true,
  legacyHeaders:   false,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
    error: { code: "RATE_LIMIT_EXCEEDED" },
  },
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 min
  max: env.isDev ? 1000 : 50,
  skip: () => env.isDev,
  message: {
    success: false,
    message: "Too many auth attempts, please try again after 15 minutes.",
    error: { code: "AUTH_RATE_LIMIT" },
  },
});
