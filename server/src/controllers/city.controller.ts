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

export function getCities(req: Request, res: Response): void {
    const query = validateListQuery(req.query);

    const result = cityService.findAll(query);

    res.status(200).json(result);
}

export function getCityById(req: Request, res: Response): void {
    const id = getCityId(req.params.id);

    const city = cityService.findById(id);

    res.status(200).json({
        data: city,
    });
}

export function createCity(req: CityBodyRequest, res: Response): void {
    const city = cityService.create(req.body);

    res.location(`/api/v1/cities/${city.id}`);

    res.status(201).json({
        data: city,
    });
}

export function updateCity(req: CityBodyRequest, res: Response): void {
    const id = getCityId(req.params.id);

    const city = cityService.update(id, req.body);

    res.status(200).json({
        data: city,
    });
}

export function deleteCity(req: Request, res: Response): void {
    const id = getCityId(req.params.id);

    cityService.delete(id);

    res.status(204).end();
}
