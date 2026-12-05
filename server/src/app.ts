import express from "express";
import helmet from "helmet";

import { config } from "./config/env.js";
import { corsMiddleware } from "./config/cors.js";

import cityRoutes from "./routes/city.routes.js";
import { authRouter } from "./routes/auth.routes.js";

import { requestLogger } from "./middleware/logger.middleware.js";

import { notFound, errorHandler } from "./middleware/error.middleware.js";

import { apiRateLimiter } from "./middleware/rate-limit.middleware.js";

const app = express();

app.disable("x-powered-by");

app.set("trust proxy", config.trustProxy);

app.use(helmet());

app.use(corsMiddleware);

app.use(requestLogger);

app.use("/api/v1", apiRateLimiter);

app.use(
    express.json({
        limit: "100kb",
        strict: true,
    }),
);

app.get("/health", (_req, res) => {
    res.status(200).json({
        status: "ok",
        service: "world-clock-api",
    });
});

app.use("/api/v1/auth", authRouter);

app.use("/api/v1/cities", cityRoutes);

app.use(notFound);

app.use(errorHandler);

export default app;
