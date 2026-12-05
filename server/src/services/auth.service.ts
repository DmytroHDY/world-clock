import { getPool } from "../config/database.js";

import type { User, UserRecord, LoginInput, LoginResponse } from "../types/auth.js";

import { hashPassword, verifyPassword } from "../utils/password.js";

import { createToken, hashToken } from "../utils/token.js";

import { HttpError } from "../utils/HttpError.js";

const SESSION_DURATION = 8 * 60 * 60 * 1000;

let dummyHash: Promise<string> | undefined;

class AuthService {
    async login(input: LoginInput): Promise<LoginResponse> {
        const email = input.email.trim().toLowerCase();

        const result = await getPool().query<UserRecord>(
            `SELECT id, email, password_hash, role
             FROM users
             WHERE email = $1`,
            [email],
        );

        const user = result.rows[0];

        dummyHash ??= hashPassword(createToken());

        const fallbackHash = await dummyHash;

        const validPassword = await verifyPassword(
            user?.password_hash ?? fallbackHash,
            input.password,
        );

        if (!user || !validPassword) {
            throw new HttpError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
        }

        const token = createToken();

        const tokenHash = hashToken(token);

        const expiresAt = new Date(Date.now() + SESSION_DURATION);

        await getPool().query(
            `DELETE FROM sessions
             WHERE expires_at <= NOW()`,
        );

        await getPool().query(
            `INSERT INTO sessions (
                token_hash,
                user_id,
                expires_at
            )
            VALUES ($1, $2, $3)`,
            [tokenHash, user.id, expiresAt],
        );

        return {
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
            },
            token,
            expiresAt: expiresAt.toISOString(),
        };
    }

    async getSession(token: string): Promise<User> {
        const tokenHash = hashToken(token);

        const result = await getPool().query<User>(
            `SELECT
                users.id,
                users.email,
                users.role
             FROM sessions
             INNER JOIN users
                ON users.id = sessions.user_id
             WHERE sessions.token_hash = $1
               AND sessions.expires_at > NOW()`,
            [tokenHash],
        );

        const user = result.rows[0];

        if (!user) {
            throw new HttpError(401, "INVALID_SESSION", "Session is invalid or expired.");
        }

        return user;
    }

    async logout(token: string): Promise<void> {
        await getPool().query(
            `DELETE FROM sessions
             WHERE token_hash = $1`,
            [hashToken(token)],
        );
    }
}

export const authService = new AuthService();
