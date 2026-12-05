import type { Request, Response } from "express";

import { authService } from "../services/auth.service.js";

import { getBearerToken } from "../middleware/auth.middleware.js";

import type { LoginInput } from "../types/auth.js";

import { HttpError } from "../utils/HttpError.js";

function validateLoginInput(body: unknown): LoginInput {
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
        throw new HttpError(400, "INVALID_BODY", "Invalid request body.");
    }

    const input = body as Record<string, unknown>;

    const email = input.email;

    const password = input.password;

    if (
        typeof email !== "string" ||
        email.trim().length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        typeof password !== "string" ||
        password.length === 0 ||
        password.length > 128
    ) {
        throw new HttpError(400, "INVALID_LOGIN_INPUT", "Invalid email or password format.");
    }

    return {
        email: email.trim().toLowerCase(),
        password,
    };
}

export async function login(req: Request, res: Response): Promise<void> {
    const input = validateLoginInput(req.body);

    const result = await authService.login(input);

    res.status(200).json({
        data: result,
    });
}

export async function getMe(req: Request, res: Response): Promise<void> {
    const token = getBearerToken(req);

    const user = await authService.getSession(token);

    res.status(200).json({
        data: user,
    });
}

export async function logout(req: Request, res: Response): Promise<void> {
    const token = getBearerToken(req);

    await authService.logout(token);

    res.status(204).end();
}
