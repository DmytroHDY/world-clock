import type { City, CityFormData } from "../types/city";

import { isCityList } from "../utils/validation";

import { request, isRecord } from "./http";

interface CitiesPageResponse {
    data: City[];
    totalPages: number;
}

function parseCitiesPage(result: unknown): CitiesPageResponse {
    if (!isRecord(result) || !isCityList(result.data) || !isRecord(result.pagination)) {
        throw new Error("Некоректний формат списку міст.");
    }

    const totalPages = result.pagination.totalPages;

    if (typeof totalPages !== "number" || !Number.isSafeInteger(totalPages) || totalPages < 0) {
        throw new Error("Некоректні дані пагінації.");
    }

    return {
        data: result.data,
        totalPages,
    };
}

function parseCity(result: unknown): City {
    if (!isRecord(result)) {
        throw new Error("Некоректна відповідь сервера.");
    }

    const items = [result.data];

    if (!isCityList(items)) {
        throw new Error("Сервер повернув некоректне місто.");
    }

    const city = items[0];

    if (!city) {
        throw new Error("Місто не знайдено.");
    }

    return city;
}

export async function fetchCities(signal: AbortSignal): Promise<City[]> {
    const cities: City[] = [];

    let page = 1;
    let totalPages = 1;

    do {
        const result = await request(`/cities?page=${page}`, { signal });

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

export async function createCity(input: CityFormData, token: string): Promise<City> {
    const result = await request(
        "/cities",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(input),
        },
        token,
    );

    return parseCity(result);
}

export async function updateCity(id: string, input: CityFormData, token: string): Promise<City> {
    const result = await request(
        `/cities/${encodeURIComponent(id)}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(input),
        },
        token,
    );

    return parseCity(result);
}

export async function deleteCity(id: string, token: string): Promise<void> {
    await request(
        `/cities/${encodeURIComponent(id)}`,
        {
            method: "DELETE",
        },
        token,
    );
}
