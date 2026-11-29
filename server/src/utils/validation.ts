import { config } from "../config/env.js";

import type {
    CityCategory,
    CityInput,
    CityListQuery,
    CitySortField,
    FieldError,
    SortOrder,
} from "../types/city.js";

import { HttpError } from "./HttpError.js";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isCityCategory(value: unknown): value is CityCategory {
    return value === "europe" || value === "america" || value === "asia" || value === "oceania";
}

export function isValidTimezone(value: string): boolean {
    try {
        new Intl.DateTimeFormat("uk-UA", {
            timeZone: value,
        });

        return true;
    } catch {
        return false;
    }
}

export function validateCityInput(input: unknown): CityInput {
    if (!isRecord(input)) {
        throw new HttpError(422, "VALIDATION_ERROR", "Invalid city data.", [
            {
                field: "body",
                message: "Request body must be an object.",
            },
        ]);
    }

    const errors: FieldError[] = [];

    const record = input;

    function readString(field: string, min: number, max: number): string {
        const value = record[field];

        if (typeof value !== "string") {
            errors.push({
                field,
                message: "Value must be a string.",
            });

            return "";
        }

        const normalized = value.trim();

        if (normalized.length < min || normalized.length > max) {
            errors.push({
                field,
                message: `Length must be between ${min} and ${max} characters.`,
            });
        }

        return normalized;
    }

    const name = readString("name", 2, 100);

    const country = readString("country", 2, 100);

    const timezone = readString("timezone", 1, 100);

    const description = readString("description", 10, 1000);

    const category = input.category;

    if (!isCityCategory(category)) {
        errors.push({
            field: "category",
            message: "Invalid city category.",
        });
    }

    if (timezone && !isValidTimezone(timezone)) {
        errors.push({
            field: "timezone",
            message: "Invalid timezone.",
        });
    }

    if (errors.length > 0) {
        throw new HttpError(422, "VALIDATION_ERROR", "Invalid city data.", errors);
    }

    return {
        name,
        country,
        timezone,
        description,
        category: isCityCategory(category) ? category : "europe",
    };
}

function isSortField(value: unknown): value is CitySortField {
    return value === "name" || value === "country" || value === "timezone";
}

function isSortOrder(value: unknown): value is SortOrder {
    return value === "asc" || value === "desc";
}

export function validateListQuery(query: Record<string, unknown>): CityListQuery {
    const errors: FieldError[] = [];

    function readNumber(field: string, fallback: number, max: number): number {
        const raw = query[field];

        if (raw === undefined) {
            return fallback;
        }

        if (typeof raw !== "string" || !/^\d+$/.test(raw)) {
            errors.push({
                field,
                message: "Value must be a positive integer.",
            });

            return fallback;
        }

        const value = Number(raw);

        if (!Number.isSafeInteger(value) || value < 1 || value > max) {
            errors.push({
                field,
                message: `Value must be between 1 and ${max}.`,
            });

            return fallback;
        }

        return value;
    }

    const page = readNumber("page", 1, 1000000);

    const limit = readNumber("limit", config.pageSize, config.maxPageSize);

    const search = query.search ?? "";
    const category = query.category ?? "all";
    const sort = query.sort ?? "name";
    const order = query.order ?? "asc";

    if (typeof search !== "string" || search.length > 100) {
        errors.push({
            field: "search",
            message: "Search must be a string of up to 100 characters.",
        });
    }

    if (category !== "all" && !isCityCategory(category)) {
        errors.push({
            field: "category",
            message: "Invalid city category.",
        });
    }

    if (!isSortField(sort)) {
        errors.push({
            field: "sort",
            message: "Invalid sort field.",
        });
    }

    if (!isSortOrder(order)) {
        errors.push({
            field: "order",
            message: "Sort order must be asc or desc.",
        });
    }

    if (errors.length > 0) {
        throw new HttpError(400, "INVALID_QUERY", "Invalid query parameters.", errors);
    }

    return {
        page,
        limit,
        search: typeof search === "string" ? search.trim() : "",
        category: isCityCategory(category) ? category : "all",
        sort: isSortField(sort) ? sort : "name",
        order: isSortOrder(order) ? order : "asc",
    };
}
