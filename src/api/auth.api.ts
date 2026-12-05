import type { AuthSession, LoginInput, User } from "../types/auth";

import { isRecord, request } from "./http";

function isUser(value: unknown): value is User {
    return (
        isRecord(value) &&
        typeof value.id === "string" &&
        typeof value.email === "string" &&
        value.role === "admin"
    );
}

function isAuthSession(value: unknown): value is AuthSession {
    return (
        isRecord(value) &&
        isUser(value.user) &&
        typeof value.token === "string" &&
        /^[a-f0-9]{64}$/.test(value.token) &&
        typeof value.expiresAt === "string" &&
        Date.parse(value.expiresAt) > Date.now()
    );
}

export async function login(input: LoginInput): Promise<AuthSession> {
    const result = await request("/auth/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
    });

    if (!isRecord(result) || !isAuthSession(result.data)) {
        throw new Error("Некоректна відповідь автентифікації.");
    }

    return result.data;
}

export async function getMe(token: string): Promise<User> {
    const result = await request(
        "/auth/me",
        {
            method: "GET",
        },
        token,
    );

    if (!isRecord(result) || !isUser(result.data)) {
        throw new Error("Некоректні дані користувача.");
    }

    return result.data;
}

export async function logout(token: string): Promise<void> {
    await request(
        "/auth/logout",
        {
            method: "POST",
        },
        token,
    );
}
