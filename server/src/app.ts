import express from "express";
import cors from "cors";

import { config } from "./config/env.js";

import cityRoutes from "./routes/city.routes.js";

import { requestLogger } from "./middleware/logger.middleware.js";

import { notFound, errorHandler } from "./middleware/error.middleware.js";

import { apiRateLimiter } from "./middleware/rate-limit.middleware.js";

const app = express();

app.disable("x-powered-by");

app.set("trust proxy", config.trustProxy);

app.use(requestLogger);

app.use(
    cors({
        origin: config.allowedOrigins,
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type"],
        exposedHeaders: ["Location"],
    }),
);

app.use("/api/v1", apiRateLimiter);

app.use(
    express.json({
        limit: "100kb",
        strict: false,
    }),
);

app.get("/health", (_req, res) => {
    res.status(200).json({
        status: "ok",
        service: "world-clock-api",
    });
});

app.use("/api/v1/cities", cityRoutes);

app.use(notFound);

app.use(errorHandler);

export default app;
