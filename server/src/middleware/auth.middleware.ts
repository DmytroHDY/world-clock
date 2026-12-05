import type { Request, Response, NextFunction } from "express";

import { authService } from "../services/auth.service.js";

import { HttpError } from "../utils/HttpError.js";

export function getBearerToken(req: Request): string {
    const authorization = req.get("authorization");

    const match = authorization?.match(/^Bearer ([a-f0-9]{64})$/i);

    const token = match?.[1];

    if (!token) {
        throw new HttpError(401, "UNAUTHORIZED", "Authentication is required.");
    }

    return token;
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
    res.setHeader("Cache-Control", "no-store");

    const token = getBearerToken(req);

    const user = await authService.getSession(token);

    if (user.role !== "admin") {
        throw new HttpError(403, "FORBIDDEN", "Administrator access is required.");
    }

    next();
}
