import "dotenv/config";

function readPositiveInteger(name: string, fallback: number): number {
    const raw = process.env[name];

    if (raw === undefined) {
        return fallback;
    }

    const value = Number(raw);

    if (!/^\d+$/.test(raw) || !Number.isSafeInteger(value) || value <= 0) {
        throw new Error(`${name} must be a positive integer.`);
    }

    return value;
}

const corsOrigin = process.env.CORS_ORIGIN;

if (!corsOrigin?.trim()) {
    throw new Error("CORS_ORIGIN environment variable is required.");
}

const allowedOrigins = corsOrigin
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

if (allowedOrigins.length === 0) {
    throw new Error("At least one CORS origin is required.");
}

const port = readPositiveInteger("PORT", 3000);

if (port > 65535) {
    throw new Error("PORT must not exceed 65535.");
}

const pageSize = readPositiveInteger("PAGE_SIZE", 10);

const maxPageSize = readPositiveInteger("MAX_PAGE_SIZE", 100);

if (pageSize > maxPageSize) {
    throw new Error("PAGE_SIZE must not exceed MAX_PAGE_SIZE.");
}

const trustProxy = process.env.TRUST_PROXY ?? "0";

if (trustProxy !== "0" && trustProxy !== "1") {
    throw new Error("TRUST_PROXY must be 0 or 1.");
}

export const config = {
    port,
    allowedOrigins,
    pageSize,
    maxPageSize,
    rateLimitWindowMs: readPositiveInteger("RATE_LIMIT_WINDOW_MS", 60000),
    rateLimitMax: readPositiveInteger("RATE_LIMIT_MAX", 100),
    trustProxy: trustProxy === "1" ? 1 : false,
};
