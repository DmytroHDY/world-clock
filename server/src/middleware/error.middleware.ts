import type { Request, Response, NextFunction } from "express";

import type { ApiErrorResponse } from "../types/city.js";

import { HttpError } from "../utils/HttpError.js";

export function notFound(_req: Request, _res: Response, next: NextFunction): void {
    next(new HttpError(404, "ROUTE_NOT_FOUND", "Requested route not found."));
}

export function errorHandler(
    error: unknown,
    _req: Request,
    res: Response,
    next: NextFunction,
): void {
    if (res.headersSent) {
        next(error);
        return;
    }

    if (error instanceof HttpError) {
        const response: ApiErrorResponse = {
            error: {
                code: error.code,
                message: error.message,
                details: error.details,
            },
        };

        res.status(error.status).json(response);

        return;
    }

    if (typeof error === "object" && error !== null && "status" in error) {
        if (error.status === 400) {
            res.status(400).json({
                error: {
                    code: "BAD_REQUEST",
                    message: "Invalid request or JSON body.",
                    details: [],
                },
            });

            return;
        }

        if (error.status === 413) {
            res.status(413).json({
                error: {
                    code: "PAYLOAD_TOO_LARGE",
                    message: "Request body is too large.",
                    details: [],
                },
            });

            return;
        }

        if (error.status === 415) {
            res.status(415).json({
                error: {
                    code: "UNSUPPORTED_MEDIA_TYPE",
                    message: "Unsupported request format.",
                    details: [],
                },
            });

            return;
        }
    }

    console.error("Internal server error:", error);

    const response: ApiErrorResponse = {
        error: {
            code: "INTERNAL_SERVER_ERROR",
            message: "An unexpected error occurred.",
            details: [],
        },
    };

    res.status(500).json(response);
}
