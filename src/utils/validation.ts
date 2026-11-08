import { categoryNames, type City, type CityCategory } from "../types/city";

export function isCityCategory(value: unknown): value is CityCategory {
    return typeof value === "string" && Object.hasOwn(categoryNames, value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

export function isValidTimezone(value: unknown): value is string {
    if (!isNonEmptyString(value)) return false;

    try {
        new Intl.DateTimeFormat("uk-UA", { timeZone: value });
        return true;
    } catch {
        return false;
    }
}

export function isCity(value: unknown): value is City {
    if (!isRecord(value)) return false;

    return (
        isNonEmptyString(value.id) &&
        isNonEmptyString(value.name) &&
        isNonEmptyString(value.country) &&
        isValidTimezone(value.timezone) &&
        isCityCategory(value.category) &&
        isNonEmptyString(value.description)
    );
}

export function isCityList(value: unknown): value is City[] {
    if (!Array.isArray(value)) return false;
    const items: unknown[] = value;
    if (!items.every(isCity)) return false;
    return new Set(items.map((city) => city.id)).size === items.length;
}
