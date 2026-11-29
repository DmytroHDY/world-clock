import { Router } from "express";

import {
    getCities,
    getCityById,
    createCity,
    updateCity,
    deleteCity,
} from "../controllers/city.controller.js";

import { validateCity } from "../middleware/validation.middleware.js";

const router = Router();

router.get("/", getCities);

router.get("/:id", getCityById);

router.post("/", validateCity, createCity);

router.put("/:id", validateCity, updateCity);

router.delete("/:id", deleteCity);

export default router;
