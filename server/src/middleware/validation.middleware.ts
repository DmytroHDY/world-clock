import type { Request, Response, NextFunction } from "express";

import { validateCityInput } from "../utils/validation.js";

export function validateCity(req: Request, _res: Response, next: NextFunction): void {
    try {
        const input: unknown = req.body;

        req.body = validateCityInput(input);

        next();
    } catch (error: unknown) {
        next(error);
    }
}
