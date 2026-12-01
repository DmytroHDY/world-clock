/* global process, console, URL */

import "dotenv/config";
import pg from "pg";
import { readFile, readdir } from "node:fs/promises";

const command = process.argv[2];
const connectionString = process.env.DATABASE_URL?.trim();

if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
}

if (!["migrate", "seed"].includes(command)) {
    throw new Error("Use migrate or seed.");
}

const pool = new pg.Pool({
    connectionString,
    connectionTimeoutMillis: 5000,
});

async function migrate(client) {
    await client.query("SELECT pg_advisory_xact_lock(41092701)");

    await client.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            version TEXT PRIMARY KEY,
            applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
    `);

    const folder = new URL("../migrations/", import.meta.url);

    const files = (await readdir(folder)).filter((name) => /^\d+.*\.sql$/.test(name)).sort();

    for (const file of files) {
        const applied = await client.query("SELECT 1 FROM schema_migrations WHERE version = $1", [
            file,
        ]);

        if (applied.rowCount) {
            continue;
        }

        const sql = await readFile(new URL(file, folder), "utf8");

        await client.query(sql);

        await client.query("INSERT INTO schema_migrations (version) VALUES ($1)", [file]);

        console.log(`Applied ${file}`);
    }
}

function validateCity(city) {
    if (!city || typeof city !== "object") {
        throw new Error("Invalid seed city");
    }

    const fields = ["id", "name", "country", "timezone", "category", "description"];

    for (const key of fields) {
        if (typeof city[key] !== "string" || !city[key].trim()) {
            throw new Error(`Invalid seed field: ${key}`);
        }
    }

    const categories = ["europe", "america", "asia", "oceania"];

    if (!categories.includes(city.category)) {
        throw new Error(`Invalid category: ${city.category}`);
    }

    new Intl.DateTimeFormat("uk-UA", {
        timeZone: city.timezone,
    }).format(new Date());
}

async function seed(client) {
    const original = JSON.parse(
        await readFile(new URL("../data/cities.json", import.meta.url), "utf8"),
    );

    const extra = JSON.parse(
        await readFile(new URL("./seed-cities.json", import.meta.url), "utf8"),
    );

    if (!Array.isArray(original) || !Array.isArray(extra)) {
        throw new Error("Expected city arrays");
    }

    const cities = [...original, ...extra];
    const seen = new Set();

    for (const city of cities) {
        validateCity(city);

        if (seen.has(city.id)) {
            continue;
        }

        seen.add(city.id);

        await client.query(
            `INSERT INTO cities (
                id,
                name,
                country,
                timezone,
                category,
                description
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT (id) DO NOTHING`,
            [city.id, city.name, city.country, city.timezone, city.category, city.description],
        );
    }

    const count = await client.query("SELECT count(*)::int AS total FROM cities");

    console.log(`Database contains ${count.rows[0].total} cities.`);
}

try {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        if (command === "migrate") {
            await migrate(client);
        } else {
            await seed(client);
        }

        await client.query("COMMIT");
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
} finally {
    await pool.end();
}
