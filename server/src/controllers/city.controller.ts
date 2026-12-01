import type { Request, Response } from "express";

import { cityService } from "../services/city.service.js";

import type { CityInput } from "../types/city.js";

import { validateListQuery } from "../utils/validation.js";

import { HttpError } from "../utils/HttpError.js";

type CityBodyRequest = Request<Request["params"], unknown, CityInput>;

function getCityId(id: unknown): string {
    if (typeof id !== "string" || !id.trim()) {
        throw new HttpError(400, "INVALID_CITY_ID", "Invalid city identifier.");
    }

    return id;
}

export async function getCities(req: Request, res: Response): Promise<void> {
    const query = validateListQuery(req.query);

    const result = await cityService.findAll(query);

    res.status(200).json(result);
}

export async function getCityById(req: Request, res: Response): Promise<void> {
    const id = getCityId(req.params.id);

    const city = await cityService.findById(id);

    res.status(200).json({
        data: city,
    });
}

export async function createCity(req: CityBodyRequest, res: Response): Promise<void> {
    const city = await cityService.create(req.body);

    res.location(`/api/v1/cities/${city.id}`);

    res.status(201).json({
        data: city,
    });
}

export async function updateCity(req: CityBodyRequest, res: Response): Promise<void> {
    const id = getCityId(req.params.id);

    const city = await cityService.update(id, req.body);

    res.status(200).json({
        data: city,
    });
}

export async function deleteCity(req: Request, res: Response): Promise<void> {
    const id = getCityId(req.params.id);

    await cityService.delete(id);

    res.status(204).end();
}
