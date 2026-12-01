import { randomUUID } from "node:crypto";

import { cityRepository } from "../repositories/city.repository.js";

import type { City, CityInput, CityListQuery } from "../types/city.js";

import { HttpError } from "../utils/HttpError.js";

function notFound(): HttpError {
    return new HttpError(404, "NOT_FOUND", "Місто не знайдено.");
}

class CityService {
    async findAll(query: CityListQuery) {
        const { data, total } = await cityRepository.findAll(query);

        return {
            data,
            pagination: {
                page: query.page,
                limit: query.limit,
                total,
                totalPages: Math.ceil(total / query.limit),
            },
        };
    }

    async findById(id: string): Promise<City> {
        const city = await cityRepository.findById(id);

        if (!city) {
            throw notFound();
        }

        return city;
    }

    async create(input: CityInput): Promise<City> {
        const city: City = {
            ...input,
            id: randomUUID(),
        };

        return cityRepository.create(city);
    }

    async update(id: string, input: CityInput): Promise<City> {
        const city = await cityRepository.update({
            ...input,
            id,
        });

        if (!city) {
            throw notFound();
        }

        return city;
    }

    async delete(id: string): Promise<void> {
        const deleted = await cityRepository.delete(id);

        if (!deleted) {
            throw notFound();
        }
    }
}

export const cityService = new CityService();
