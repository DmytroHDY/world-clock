import "dotenv/config";
import pg from "pg";
import type { Pool } from "pg";

let pool: Pool | undefined;

export function getPool(): Pool {
    if (!pool) {
        const connectionString = process.env.DATABASE_URL?.trim();

        if (!connectionString) {
            throw new Error("DATABASE_URL is not configured.");
        }

        pool = new pg.Pool({
            connectionString,
            max: 10,
            idleTimeoutMillis: 30_000,
            connectionTimeoutMillis: 5_000,
        });

        pool.on("error", (error: Error) => {
            console.error("Unexpected PostgreSQL pool error:", error.message);
        });
    }

    return pool;
}

export async function checkDatabase(): Promise<void> {
    await getPool().query("SELECT id FROM cities LIMIT 1");
}

export async function closeDatabase(): Promise<void> {
    const activePool = pool;
    pool = undefined;

    await activePool?.end();
}
