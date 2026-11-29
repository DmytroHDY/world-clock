import { rateLimit } from "express-rate-limit";

import { config } from "../config/env.js";

import { HttpError } from "../utils/HttpError.js";

export const apiRateLimiter = rateLimit({
    windowMs: config.rateLimitWindowMs,

    limit: config.rateLimitMax,

    standardHeaders: "draft-8",

    legacyHeaders: false,

    handler: (_req, _res, next) => {
        next(new HttpError(429, "TOO_MANY_REQUESTS", "Too many requests. Please try again later."));
    },
});
