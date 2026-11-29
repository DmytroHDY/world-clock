import type { City, CityFormData } from "../types/city";
import { isCityList } from "../utils/validation";

const configuredUrl: unknown = import.meta.env.VITE_API_URL;

const API_URL =
    typeof configuredUrl === "string"
        ? configuredUrl.trim().replace(/\/+$/, "")
        : "";

interface CitiesPageResponse {
    data: City[];
    totalPages: number;
}

function isRecord(
    value: unknown,
): value is Record<string, unknown> {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
    );
}

function getApiUrl(path: string): string {
    if (!API_URL) {
        throw new Error("Не налаштовано адресу REST API.");
    }

    return `${API_URL}${path}`;
}

async function request(
    path: string,
    options?: RequestInit,
): Promise<unknown> {
    const response = await fetch(getApiUrl(path), options);

    let result: unknown;

    try {
        result = await response.json();
    } catch {
        throw new Error(
            `Некоректна відповідь сервера: ${response.status}`,
        );
    }

    if (!response.ok) {
        if (
            isRecord(result) &&
            isRecord(result.error) &&
            typeof result.error.message === "string"
        ) {
            throw new Error(result.error.message);
        }

        throw new Error(`Помилка HTTP: ${response.status}`);
    }

    return result;
}

function parseCitiesPage(
    result: unknown,
): CitiesPageResponse {
    if (
        !isRecord(result) ||
        !isCityList(result.data) ||
        !isRecord(result.pagination)
    ) {
        throw new Error("Некоректний формат списку міст.");
    }

    const totalPages = result.pagination.totalPages;

    if (
        typeof totalPages !== "number" ||
        !Number.isSafeInteger(totalPages) ||
        totalPages < 0
    ) {
        throw new Error("Некоректні дані пагінації.");
    }

    return {
        data: result.data,
        totalPages,
    };
}

export async function fetchCities(
    signal: AbortSignal,
): Promise<City[]> {
    const cities: City[] = [];

    let page = 1;
    let totalPages = 1;

    do {
        const result = await request(
            `/cities?page=${page}`,
            { signal },
        );

        const parsed = parseCitiesPage(result);

        cities.push(...parsed.data);

        totalPages = parsed.totalPages;

        page += 1;
    } while (page <= totalPages);

    if (!isCityList(cities)) {
        throw new Error("Отримано некоректний список міст.");
    }

    return cities;
}

export async function createCity(
    input: CityFormData,
): Promise<City> {
    const result = await request("/cities", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
    });

    if (!isRecord(result)) {
        throw new Error("Некоректна відповідь сервера.");
    }

    const items = [result.data];

    if (!isCityList(items)) {
        throw new Error("Сервер повернув некоректне місто.");
    }

    const city = items[0];

    if (!city) {
        throw new Error("Створене місто не знайдено.");
    }

    return city;
}