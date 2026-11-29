import { readFileSync } from "node:fs";

import type { City } from "../types/city.js";

import { validateCityInput } from "../utils/validation.js";

function loadInitialCities(): City[] {
    const file = new URL("../../data/cities.json", import.meta.url);

    const content = readFileSync(file, "utf-8");

    const data: unknown = JSON.parse(content);

    if (!Array.isArray(data)) {
        throw new Error("Invalid initial cities data.");
    }

    const items: unknown[] = data;

    const cities = items.map((item): City => {
        if (
            typeof item !== "object" ||
            item === null ||
            !("id" in item) ||
            typeof item.id !== "string" ||
            !item.id.trim()
        ) {
            throw new Error("Invalid city identifier.");
        }

        return {
            id: item.id,
            ...validateCityInput(item),
        };
    });

    const identifiers = new Set(cities.map((city) => city.id));

    if (identifiers.size !== cities.length) {
        throw new Error("Duplicate city identifiers.");
    }

    return cities;
}

class CityRepository {
    private readonly cities = new Map<string, City>(
        loadInitialCities().map((city): [string, City] => [city.id, city]),
    );

    findAll(): City[] {
        return Array.from(this.cities.values());
    }

    findById(id: string): City | undefined {
        return this.cities.get(id);
    }

    save(city: City): City {
        this.cities.set(city.id, city);

        return city;
    }

    delete(id: string): boolean {
        return this.cities.delete(id);
    }
}

export const cityRepository = new CityRepository();
