import "dotenv/config";

import process from "node:process";
import console from "node:console";
import { randomUUID } from "node:crypto";

import pg from "pg";
import { argon2id, hash } from "argon2";

const connectionString = process.env.DATABASE_URL?.trim();

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();

const password = process.env.ADMIN_PASSWORD;

if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
}

if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Enter a valid ADMIN_EMAIL.");
}

if (!password || password.length < 15 || password.length > 128) {
    throw new Error("ADMIN_PASSWORD must contain 15-128 characters.");
}

const pool = new pg.Pool({
    connectionString,
    connectionTimeoutMillis: 5000,
});

try {
    const passwordHash = await hash(password, {
        type: argon2id,
        memoryCost: 19456,
        timeCost: 2,
        parallelism: 1,
    });

    const result = await pool.query(
        `INSERT INTO users (
            id,
            email,
            password_hash,
            role
        )
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (email) DO NOTHING
        RETURNING id, email, role`,
        [randomUUID(), email, passwordHash, "admin"],
    );

    if (result.rowCount === 0) {
        throw new Error("Administrator already exists.");
    }

    console.log("Administrator created successfully.");
    console.log(result.rows[0]);
} catch (error) {
    console.error(error instanceof Error ? error.message : "Administrator creation failed.");

    process.exitCode = 1;
} finally {
    await pool.end();
}
