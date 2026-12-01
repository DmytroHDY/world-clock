import { getPool } from "../config/database.js";
import type { City, CityListQuery } from "../types/city.js";

const fields = "id, name, country, timezone, category, description";

function sortColumn(sort: CityListQuery["sort"]): string {
    switch (sort) {
        case "country":
            return "country";

        case "timezone":
            return "timezone";

        default:
            return "name";
    }
}

interface CityPage {
    data: City[];
    total: number;
}

class CityRepository {
    async findAll(query: CityListQuery): Promise<CityPage> {
        const column = sortColumn(query.sort);

        const direction = query.order === "desc" ? "DESC" : "ASC";

        const category = query.category === "all" ? null : (query.category ?? null);

        const offset = (query.page - 1) * query.limit;

        const result = await getPool().query<CityPage>(
            `WITH filtered AS NOT MATERIALIZED (
                SELECT ${fields}
                FROM cities
                WHERE ($1::text IS NULL OR category = $1)
                  AND (
                    $2::text = '' OR
                    strpos(
                        lower(concat_ws(
                            ' ',
                            name,
                            country,
                            timezone,
                            description,
                            category
                        )),
                        lower($2)
                    ) > 0
                  )
            ), page_rows AS (
                SELECT *
                FROM filtered
                ORDER BY lower(${column}) ${direction}, id ASC
                LIMIT $3 OFFSET $4
            )
            SELECT
                (SELECT count(*)::int FROM filtered) AS total,
                COALESCE(
                    (
                        SELECT json_agg(
                            p ORDER BY lower(p.${column}) ${direction}, p.id ASC
                        )
                        FROM page_rows p
                    ),
                    '[]'::json
                ) AS data`,
            [category, query.search?.trim() ?? "", query.limit, offset],
        );

        return (
            result.rows[0] ?? {
                data: [],
                total: 0,
            }
        );
    }

    async findById(id: string): Promise<City | undefined> {
        const result = await getPool().query<City>(
            `SELECT ${fields}
             FROM cities
             WHERE id = $1`,
            [id],
        );

        return result.rows[0];
    }

    async create(city: City): Promise<City> {
        const result = await getPool().query<City>(
            `INSERT INTO cities (
                id,
                name,
                country,
                timezone,
                category,
                description
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING ${fields}`,
            [city.id, city.name, city.country, city.timezone, city.category, city.description],
        );

        const created = result.rows[0];

        if (!created) {
            throw new Error("City insert returned no row.");
        }

        return created;
    }

    async update(city: City): Promise<City | undefined> {
        const result = await getPool().query<City>(
            `UPDATE cities
             SET
                name = $2,
                country = $3,
                timezone = $4,
                category = $5,
                description = $6,
                updated_at = NOW()
             WHERE id = $1
             RETURNING ${fields}`,
            [city.id, city.name, city.country, city.timezone, city.category, city.description],
        );

        return result.rows[0];
    }

    async delete(id: string): Promise<boolean> {
        const result = await getPool().query("DELETE FROM cities WHERE id = $1", [id]);

        return (result.rowCount ?? 0) > 0;
    }
}

export const cityRepository = new CityRepository();
