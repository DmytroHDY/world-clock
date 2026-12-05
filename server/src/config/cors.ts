import "dotenv/config";

import cors from "cors";

import { HttpError } from "../utils/HttpError.js";

const isProduction = process.env.NODE_ENV === "production";

const configuredOrigins = process.env.CORS_ORIGINS?.trim();

if (isProduction && !configuredOrigins) {
    throw new Error("CORS_ORIGINS must be configured in production.");
}

const origins = (configuredOrigins ?? "http://localhost:5173,http://localhost:4173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

for (const origin of origins) {
    const url = new URL(origin);

    if (
        !["http:", "https:"].includes(url.protocol) ||
        url.origin !== origin ||
        (isProduction && url.protocol !== "https:")
    ) {
        throw new Error("Invalid CORS origin.");
    }
}

const allowedOrigins = new Set(origins);

export const corsMiddleware = cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
            callback(null, true);

            return;
        }

        callback(new HttpError(403, "CORS_FORBIDDEN", "Origin is not allowed."));
    },

    methods: ["GET", "HEAD", "POST", "PUT", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"],

    exposedHeaders: ["Location"],

    credentials: false,

    maxAge: 600,
});
