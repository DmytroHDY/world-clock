import { Router } from "express";

import {
    getCities,
    getCityById,
    createCity,
    updateCity,
    deleteCity,
} from "../controllers/city.controller.js";

import { validateCity } from "../middleware/validation.middleware.js";
import { requireAdmin } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", getCities);

router.get("/:id", getCityById);

router.post("/", requireAdmin, validateCity, createCity);

router.put("/:id", requireAdmin, validateCity, updateCity);

router.delete("/:id", requireAdmin, deleteCity);

export default router;
