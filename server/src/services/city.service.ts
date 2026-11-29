import { randomUUID } from "node:crypto";

import { cityRepository } from "../repositories/city.repository.js";

import type { City, CityInput, CityListQuery, PaginatedResponse } from "../types/city.js";

import { HttpError } from "../utils/HttpError.js";

class CityService {
    findAll(query: CityListQuery): PaginatedResponse<City> {
        const search = query.search.toLocaleLowerCase("uk-UA");

        const filteredCities = cityRepository.findAll().filter((city) => {
            const searchableText = [city.name, city.country, city.timezone, city.description]
                .join(" ")
                .toLocaleLowerCase("uk-UA");

            const matchesSearch = searchableText.includes(search);

            const matchesCategory = query.category === "all" || city.category === query.category;

            return matchesSearch && matchesCategory;
        });

        filteredCities.sort((first, second) => {
            const result = first[query.sort].localeCompare(second[query.sort], "uk-UA");

            return query.order === "asc" ? result : -result;
        });

        const total = filteredCities.length;

        const start = (query.page - 1) * query.limit;

        const end = start + query.limit;

        return {
            data: filteredCities.slice(start, end),
            pagination: {
                page: query.page,
                limit: query.limit,
                total,
                totalPages: Math.ceil(total / query.limit),
            },
        };
    }

    findById(id: string): City {
        const city = cityRepository.findById(id);

        if (!city) {
            throw new HttpError(404, "CITY_NOT_FOUND", "City not found.");
        }

        return city;
    }

    create(input: CityInput): City {
        const city: City = {
            id: randomUUID(),
            ...input,
        };

        return cityRepository.save(city);
    }

    update(id: string, input: CityInput): City {
        const existingCity = this.findById(id);

        const updatedCity: City = {
            ...existingCity,
            ...input,
        };

        return cityRepository.save(updatedCity);
    }

    delete(id: string): void {
        this.findById(id);

        cityRepository.delete(id);
    }
}

export const cityService = new CityService();
